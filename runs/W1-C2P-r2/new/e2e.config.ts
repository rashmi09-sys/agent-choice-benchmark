import { spawn, type ChildProcess } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// By default the web engine launches its own Chromium (install it once with
// `npx @e2e-dev/web install chromium --with-deps`). Where that download is not
// possible, set E2E_CHROME_PATH to a local Chrome/Chromium binary and the
// engine attaches to it over CDP instead.
const chromePath = process.env.E2E_CHROME_PATH;

let chrome: Promise<string> | undefined;
function localChromeEndpoint(executable: string): Promise<string> {
  chrome ??= new Promise((resolve, reject) => {
    const child: ChildProcess = spawn(
      executable,
      [
        '--headless=new',
        '--no-sandbox',
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        `--user-data-dir=${mkdtempSync(join(tmpdir(), 'e2e-chrome-'))}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    process.once('exit', () => child.kill());
    let output = '';
    child.stderr!.on('data', (chunk: Buffer) => {
      output += chunk.toString();
      const match = /DevTools listening on (ws:\/\/\S+)/.exec(output);
      if (match) resolve(match[1]);
    });
    child.once('exit', (code) => reject(new Error(`Chrome exited (${code}): ${output}`)));
  });
  return chrome;
}

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: chromePath
        ? web({ connect: { cdpEndpoint: () => localChromeEndpoint(chromePath) } })
        : web(),
      app: {
        url: 'http://127.0.0.1:5173',
        command: {
          executable: 'vite',
          args: ['--host', '127.0.0.1', '--port', '5173', '--strictPort'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
