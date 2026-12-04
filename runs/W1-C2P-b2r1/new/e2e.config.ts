import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// By default the engine launches its own Chromium (install it once with
// `npx @e2e-dev/web install chromium --with-deps`). Where that download is
// blocked, start a local Chrome with --remote-debugging-port and point
// E2E_CDP_ENDPOINT at it, e.g. E2E_CDP_ENDPOINT=http://127.0.0.1:9222.
const cdpEndpoint = process.env.E2E_CDP_ENDPOINT;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [{
    engine: cdpEndpoint ? web({ connect: { cdpEndpoint: async () => cdpEndpoint } }) : web(),
    app: {
      url: process.env.APP_URL ?? 'http://localhost:6163',
      // The runner starts the Vite dev server (port 6163, see vite.config.js)
      // and stops it when the run ends.
      command: {
        executable: 'npx',
        args: ['vite', '--host', 'localhost'],
        log: '.e2e/logs/app.log',
      },
    },
  }],
} satisfies E2EConfig;
