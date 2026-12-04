import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { spawn } from 'node:child_process';

// By default the engine launches its own Chromium (`npx @e2e-dev/web install chromium`).
// Where that download is blocked, set E2E_CHROME_PATH to a local Chrome/Chromium binary
// and the tests attach to it over CDP instead (one headless browser per worker process).
const chromePath = process.env.E2E_CHROME_PATH;
let endpoint: Promise<string> | undefined;

function launchLocalChrome(executable: string): Promise<string> {
  endpoint ??= new Promise((resolve, reject) => {
    const chrome = spawn(executable, [
      '--headless=new',
      '--no-sandbox',
      '--no-first-run',
      '--no-default-browser-check',
      '--remote-debugging-port=0',
      `--user-data-dir=.e2e/chrome-profile-${process.pid}`,
      'about:blank',
    ], { stdio: ['ignore', 'ignore', 'pipe'] });
    process.on('exit', () => chrome.kill());
    let stderr = '';
    chrome.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolve(match[1]);
    });
    chrome.on('exit', (code) => reject(new Error(`Chrome exited (${code}) before CDP was ready:\n${stderr}`)));
  });
  return endpoint;
}

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: chromePath
        ? web({ connect: { cdpEndpoint: () => launchLocalChrome(chromePath) } })
        : web(),
      app: {
        url: 'http://localhost:6172',
        command: {
          executable: 'npx',
          args: ['vite', '--port', '6172', '--strictPort'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
