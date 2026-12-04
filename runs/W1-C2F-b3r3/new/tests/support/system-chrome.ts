// Launches a locally installed Chrome and hands its CDP endpoint to the web engine.
// Used only when E2E_CHROME_PATH is set (e.g. where the bundled Chromium cannot be downloaded).
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

export async function launchSystemChrome(executable: string, signal: AbortSignal): Promise<string> {
  const profile = mkdtempSync(path.join(tmpdir(), 'e2e-chrome-'));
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
  const stop = () => {
    child.kill('SIGKILL');
    rmSync(profile, { recursive: true, force: true });
  };
  process.once('exit', stop);
  signal.addEventListener('abort', stop, { once: true });

  return new Promise((resolve, reject) => {
    let output = '';
    child.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString();
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    child.once('exit', (code) => reject(new Error(`Chrome exited with code ${code} before CDP was ready:\n${output}`)));
    child.once('error', reject);
  });
}
