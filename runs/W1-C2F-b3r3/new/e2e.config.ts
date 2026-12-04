import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { launchSystemChrome } from './tests/support/system-chrome.ts';

// Set E2E_CHROME_PATH to drive an installed Chrome instead of the bundled Chromium.
const chromePath = process.env.E2E_CHROME_PATH;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: chromePath
        ? web({ connect: { cdpEndpoint: (signal) => launchSystemChrome(chromePath, signal) } })
        : web(),
      app: {
        url: 'http://127.0.0.1:6174',
        command: {
          executable: 'node',
          args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
