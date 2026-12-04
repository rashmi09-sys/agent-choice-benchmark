import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { BrowserLease, BrowserProvider } from '@e2e-dev/web';

interface ChromeLease extends BrowserLease {
  readonly pid: number;
  readonly profileDir: string;
}

/**
 * Launches an already-installed Chrome/Chromium (for machines where the
 * engine's own browser download is blocked) and hands the engine its CDP
 * endpoint. Enabled from e2e.config.ts when E2E_CHROME_PATH is set.
 */
export function systemChrome(executable: string): BrowserProvider {
  return {
    name: 'system-chrome',
    scope: 'worker',
    async acquire(request) {
      const profileDir = await mkdtemp(join(tmpdir(), 'e2e-chrome-'));
      const child = spawn(
        executable,
        [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          '--remote-debugging-address=127.0.0.1',
          '--remote-debugging-port=0',
          `--user-data-dir=${profileDir}`,
          'about:blank',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'], detached: false },
      );
      const cdpEndpoint = await new Promise<string>((resolve, reject) => {
        let output = '';
        const timer = setTimeout(() => reject(new Error(`Chrome did not start:\n${output}`)), 30_000);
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
          reject(new Error(`Chrome exited with code ${code}:\n${output}`));
        });
        request.signal.addEventListener('abort', () => {
          clearTimeout(timer);
          child.kill();
          reject(new Error('cancelled'));
        });
      });
      child.stderr.resume();
      child.unref();
      const lease: ChromeLease = { id: `chrome-${child.pid}`, cdpEndpoint, pid: child.pid!, profileDir };
      return lease;
    },
    async release(lease) {
      const { pid, profileDir } = lease as ChromeLease;
      try {
        process.kill(pid);
      } catch {
        // already gone
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
      await rm(profileDir, { recursive: true, force: true });
    },
  };
}
