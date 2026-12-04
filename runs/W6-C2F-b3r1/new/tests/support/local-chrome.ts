import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BrowserProvider } from '@e2e-dev/web';

/**
 * Launches an already-installed Chrome/Chromium binary per worker and hands
 * its DevTools endpoint to the web engine. Used only when E2E_CHROME_PATH is
 * set, for machines where the engine cannot download its own Chromium.
 */
export function localChrome(executable: string): BrowserProvider {
  return {
    name: 'local-chrome',
    scope: 'worker',
    async acquire(request) {
      const userDataDir = mkdtempSync(join(tmpdir(), 'acme-e2e-chrome-'));
      const child = spawn(
        executable,
        [
          '--headless=new',
          '--no-sandbox',
          '--no-first-run',
          '--no-default-browser-check',
          '--disable-gpu',
          '--remote-debugging-address=127.0.0.1',
          '--remote-debugging-port=0',
          `--user-data-dir=${userDataDir}`,
          'about:blank',
        ],
        // Own process group, so release also stops a wrapper script's children.
        { stdio: ['ignore', 'ignore', 'pipe'], detached: true },
      );
      const cdpEndpoint = await new Promise<string>((resolve, reject) => {
        let output = '';
        const timer = setTimeout(() => reject(new Error(`Chrome did not start: ${output}`)), 30_000);
        child.stderr.on('data', (chunk: Buffer) => {
          output += chunk.toString();
          const match = /DevTools listening on (ws:\/\/\S+)/.exec(output);
          if (match) {
            clearTimeout(timer);
            resolve(match[1]!);
          }
        });
        child.once('exit', (code) => {
          clearTimeout(timer);
          reject(new Error(`Chrome exited with code ${code}: ${output}`));
        });
        request.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          if (child.pid !== undefined) process.kill(-child.pid, 'SIGKILL');
          reject(new Error('Chrome launch aborted'));
        });
      });
      child.stderr.resume();
      return { id: `local-chrome-${child.pid}`, cdpEndpoint, pid: child.pid, userDataDir };
    },
    async release(lease) {
      const { pid, userDataDir } = lease as typeof lease & { pid?: number; userDataDir?: string };
      if (pid !== undefined) {
        try {
          process.kill(-pid, 'SIGKILL');
        } catch {
          // already gone
        }
      }
      if (userDataDir !== undefined) rmSync(userDataDir, { recursive: true, force: true });
    },
  };
}
