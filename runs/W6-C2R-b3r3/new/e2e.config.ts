import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

// By default the engine launches its own Chromium (downloaded on first run).
// Where that download is blocked, start any Chrome with
// `--remote-debugging-port=9222` and set E2E_CDP_URL=http://127.0.0.1:9222.
const cdpUrl = process.env.E2E_CDP_URL;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      engine: web(
        cdpUrl
          ? {
              connect: {
                cdpEndpoint: async (signal) => {
                  const res = await fetch(`${cdpUrl}/json/version`, { signal });
                  const { webSocketDebuggerUrl } = (await res.json()) as { webSocketDebuggerUrl: string };
                  return webSocketDebuggerUrl;
                },
              },
            }
          : {},
      ),
      app: {
        url: 'http://localhost:6183',
        command: {
          executable: 'npx',
          args: ['vite', '--port', '6183', '--strictPort'],
          startupTimeout: 60_000,
          log: '.e2e/logs/app.log',
        },
      },
    },
  ],
} satisfies E2EConfig;
