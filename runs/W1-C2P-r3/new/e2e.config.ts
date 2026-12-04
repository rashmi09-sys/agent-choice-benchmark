import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { launchLocalChrome } from './tests/support/local-chrome.ts';

const chromePath = process.env.E2E_CHROME_PATH;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: chromePath ? web({ connect: { cdpEndpoint: launchLocalChrome(chromePath) } }) : web(),
      app: {
        // Port 0: the runner picks a free port and passes it to Vite as {port}.
        url: 'http://127.0.0.1:0',
        command: {
          executable: 'node',
          args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '{port}', '--strictPort'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
