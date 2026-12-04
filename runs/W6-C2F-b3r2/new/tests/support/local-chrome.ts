import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BrowserProvider } from '@e2e-dev/web';

/**
 * Launches an already-installed Chrome/Chromium (CHROME_PATH) over CDP, for
 * machines where `npx @e2e-dev/web install chromium` cannot download a browser.
 */
export function localChrome(executable: string): BrowserProvider {
  const running = new Map<string, { child: ChildProcess; profile: string }>();
  return {
    name: 'local-chrome',
    scope: 'worker',
    async acquire(request) {
      const profile = mkdtempSync(join(tmpdir(), 'e2e-chrome-'));
      const child = spawn(
        executable,
        [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          '--no-first-run',
          '--no-default-browser-check',
          '--remote-debugging-port=0',
          `--user-data-dir=${profile}`,
          'about:blank',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] },
      );
      const cdpEndpoint = await new Promise<string>((resolve, reject) => {
        let output = '';
        const timer = setTimeout(() => reject(new Error(`${executable} did not start:\n${output}`)), 30_000);
        child.stderr?.on('data', (chunk: Buffer) => {
          output += chunk.toString();
          const match = /DevTools listening on (ws:\/\/\S+)/.exec(output);
          if (match) {
            clearTimeout(timer);
            resolve(match[1]!);
          }
        });
        child.once('exit', (code) => {
          clearTimeout(timer);
          reject(new Error(`${executable} exited with ${code}:\n${output}`));
        });
        request.signal.addEventListener('abort', () => child.kill());
      });
      const id = `chrome-${request.slot}-${child.pid}`;
      running.set(id, { child, profile });
      return { id, cdpEndpoint };
    },
    async release(lease) {
      const entry = running.get(lease.id);
      if (!entry) return;
      running.delete(lease.id);
      await new Promise<void>((resolve) => {
        if (entry.child.exitCode !== null) return resolve();
        entry.child.once('exit', () => resolve());
        entry.child.kill();
      });
      rmSync(entry.profile, { recursive: true, force: true });
    },
  };
}
