import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { localChrome } from './tests/support/local-chrome.ts';

// When Playwright's Chromium cannot be downloaded (sandboxed Linux), set
// E2E_CHROME_PATH to an installed Chrome and the suite drives it over CDP.
const chromePath = process.env.E2E_CHROME_PATH;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: web(chromePath ? { browser: localChrome(chromePath) } : {}),
      app: {
        url: 'http://127.0.0.1:6179',
        command: {
          executable: 'node',
          args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
