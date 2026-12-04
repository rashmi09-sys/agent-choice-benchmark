// Fallback for machines where Playwright's Chromium cannot be downloaded:
// set E2E_CHROME_PATH to an installed Chrome/Chromium and the web engine
// attaches to it over CDP instead of launching its own browser.
import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const launched: { child: ChildProcess; profile: string }[] = [];

process.once('exit', () => {
  for (const { child, profile } of launched) {
    child.kill('SIGKILL');
    rmSync(profile, { recursive: true, force: true });
  }
});

export async function launchSystemChrome(executable: string, signal: AbortSignal): Promise<string> {
  const profile = mkdtempSync(join(tmpdir(), 'e2e-chrome-'));
  const child = spawn(
    executable,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${profile}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  launched.push({ child, profile });

  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 300; i++) {
    signal.throwIfAborted();
    if (child.exitCode !== null) throw new Error(`${executable} exited with code ${child.exitCode}`);
    try {
      const [port, path] = readFileSync(portFile, 'utf8').trim().split('\n');
      if (port && path) return `ws://127.0.0.1:${port}${path}`;
    } catch {
      // not written yet
    }
    await delay(100);
  }
  throw new Error(`${executable} did not open a DevTools port within 30 s`);
}
