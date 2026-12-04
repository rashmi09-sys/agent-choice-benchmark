// Launches a Chrome already installed on the machine and returns its CDP
// endpoint, for hosts that cannot download Playwright's bundled Chromium.
// Opt in with CHROME_PATH=/path/to/chrome; see e2e.config.ts.
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let endpoint: Promise<string> | undefined;
let child: ChildProcess | undefined;

function stop(profile: string): void {
  child?.kill('SIGKILL');
  child = undefined;
  endpoint = undefined;
  rmSync(profile, { recursive: true, force: true });
}

export function systemChromeEndpoint(executable: string): Promise<string> {
  if (child && child.exitCode === null && endpoint) return endpoint;
  const profile = mkdtempSync(join(tmpdir(), 'e2e-chrome-'));
  endpoint = new Promise<string>((resolve, reject) => {
    const proc = spawn(executable, [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    child = proc;
    let stderr = '';
    proc.stderr!.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(stderr);
      if (match) resolve(match[1]);
    });
    proc.on('error', reject);
    proc.on('exit', (code) => reject(new Error(`Chrome exited with code ${code} before CDP was ready:\n${stderr}`)));
  });
  process.once('exit', () => stop(profile));
  return endpoint;
}
