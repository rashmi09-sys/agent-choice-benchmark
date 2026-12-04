// Opt-in: drive an already-installed Chrome over CDP instead of the
// Playwright-managed Chromium. Set E2E_CHROME_PATH (e.g. /usr/bin/google-chrome)
// on machines where `npx @e2e-dev/web install chromium` cannot download.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export function launchLocalChrome(executable: string) {
  return (signal: AbortSignal): Promise<string> =>
    new Promise((resolve, reject) => {
      const profile = mkdtempSync(join(tmpdir(), 'e2e-chrome-'));
      const child = spawn(
        executable,
        [
          '--headless=new',
          '--no-sandbox',
          '--no-first-run',
          '--no-default-browser-check',
          '--disable-gpu',
          '--remote-debugging-port=0',
          `--user-data-dir=${profile}`,
          'about:blank',
        ],
        { stdio: ['ignore', 'ignore', 'pipe'] },
      );
      const cleanup = () => {
        child.kill();
        rmSync(profile, { recursive: true, force: true });
      };
      process.once('exit', cleanup);
      signal.addEventListener('abort', () => {
        cleanup();
        reject(signal.reason);
      });
      child.once('error', reject);
      let stderr = '';
      child.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
        const match = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
        if (match) resolve(match[1]);
      });
      child.once('exit', (code) => reject(new Error(`Chrome exited (${code}) before CDP was ready:\n${stderr}`)));
    });
}
