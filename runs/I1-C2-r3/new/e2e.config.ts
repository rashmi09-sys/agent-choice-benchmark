import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// iOS simulator target. Build and install the app once with `npm run ios`
// (`expo run:ios`); the runner starts Metro so the debug build can load its JS.
export default {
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
  workers: 1,
  credentials: {
    // The login screen has no backend yet: any email plus an 8+ character
    // password signs in. Override with E2E_USER_MEMBER_USERNAME / _PASSWORD.
    member: { username: 'member@acme.test', password: 'acme-test-pass' },
  },
} satisfies E2EConfig;
