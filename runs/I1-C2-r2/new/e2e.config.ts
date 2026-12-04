import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// iOS simulator target for the Acme app. Build and install the debug app once
// with `npx expo run:ios`; the runner starts Metro so the build can load its JS.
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
  // One worker per simulator.
  workers: 1,
  credentials: {
    // The app accepts any email with a password of 8+ characters.
    // Override per run with E2E_USER_MEMBER_USERNAME / E2E_USER_MEMBER_PASSWORD.
    member: { username: 'member@example.test', password: 'acme-test-pass' },
  },
} satisfies E2EConfig;
