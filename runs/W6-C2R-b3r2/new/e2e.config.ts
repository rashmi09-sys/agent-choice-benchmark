import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { defineConfig, defineService } from 'e2e';
import { web } from '@e2e-dev/web';

// By default the web engine downloads and launches its own Chromium.
// Where that download is blocked, set E2E_CHROME_PATH to a local Chrome
// (e.g. /usr/bin/google-chrome) and the run attaches to it over CDP instead.
const chromePath = process.env.E2E_CHROME_PATH;
const cdpPort = Number(process.env.E2E_CHROME_CDP_PORT ?? 9333);
const cdpUrl = `http://127.0.0.1:${cdpPort}`;

const systemChrome = defineService({
  async *start({ signal }) {
    if (!chromePath) {
      yield {};
      return;
    }
    const profile = await mkdtemp(join(tmpdir(), 'e2e-chrome-'));
    const chrome = spawn(chromePath, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--no-first-run',
      `--user-data-dir=${profile}`, `--remote-debugging-port=${cdpPort}`, 'about:blank',
    ], { stdio: 'ignore' });
    try {
      for (let i = 0; ; i++) {
        if (signal.aborted) throw signal.reason;
        try {
          if ((await fetch(`${cdpUrl}/json/version`)).ok) break;
        } catch {
          if (i > 100) throw new Error(`Chrome at ${chromePath} did not open CDP on ${cdpUrl}`);
        }
        await sleep(100);
      }
      yield { cdpUrl };
    } finally {
      chrome.kill();
      if (chrome.exitCode === null) await once(chrome, 'exit');
      await rm(profile, { recursive: true, force: true });
    }
  },
});

export default defineConfig({
  tests: 'tests/**/*.e2e.ts',
  services: { systemChrome },
  targets: [{
    engine: chromePath ? web({ connect: { cdpEndpoint: () => cdpUrl } }) : web(),
    app: {
      url: process.env.APP_URL ?? 'http://127.0.0.1:6182',
      // The runner starts the Vite dev server (port 6182, see vite.config.js) and stops it after the run.
      command: {
        executable: 'node',
        args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'],
        log: '.e2e/logs/app.log',
      },
    },
  }],
});
