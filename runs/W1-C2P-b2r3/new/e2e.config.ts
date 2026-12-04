import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// Set E2E_CDP_ENDPOINT (e.g. ws://127.0.0.1:9222/devtools/browser/...) to drive an
// already-running Chrome instead of the Playwright-managed Chromium, for machines
// where `npx @e2e-dev/web install chromium` cannot download browsers.
const cdpEndpoint = process.env.E2E_CDP_ENDPOINT;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: cdpEndpoint ? web({ connect: { cdpEndpoint: async () => cdpEndpoint } }) : web(),
      app: {
        url: 'http://localhost:6165',
        command: {
          executable: 'npx',
          args: ['vite', '--port', '6165', '--strictPort'],
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
