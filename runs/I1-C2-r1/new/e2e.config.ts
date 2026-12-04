import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// iOS simulator target. Build and install the debug app once first with
// `npx expo run:ios`; the runner starts Metro so the app can load its bundle.
export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      name: 'ios',
      engine: mobile({ platform: 'ios' }),
      app: {
        bundleId: 'com.acme.mobile',
        command: {
          executable: 'npx',
          args: ['expo', 'start', '--port', '8081'],
          startupTimeout: 120_000,
          log: '.e2e/logs/metro.log',
        },
        readyUrl: 'http://localhost:8081/status',
      },
    },
  ],
  // One simulator, one worker.
  workers: 1,
  credentials: {
    user: {
      // The login screen accepts any email with a password of 8+ characters.
      // Override with E2E_USER_USER_USERNAME / E2E_USER_USER_PASSWORD.
      username: 'ada@example.test',
      password: 'correct-horse-1',
    },
  },
} satisfies E2EConfig;
