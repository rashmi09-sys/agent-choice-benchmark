import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { systemChrome } from './tests/support/system-chrome.ts';

// By default the engine launches its own Chromium (install it once with
// `npx @e2e-dev/web install chromium --with-deps`). Set E2E_CHROME_PATH to an
// installed Chrome to use that instead, e.g. E2E_CHROME_PATH=/usr/bin/google-chrome.
const chromePath = process.env.E2E_CHROME_PATH;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: web(chromePath ? { browser: systemChrome(chromePath) } : {}),
      app: {
        url: 'http://127.0.0.1:6164',
        command: {
          executable: 'node',
          args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
