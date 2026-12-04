import { existsSync } from 'node:fs';
import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// The runner loads no .env by itself. Workers re-import this file, so this runs in each of them.
if (existsSync('.env')) process.loadEnvFile('.env');

const metroPort = '8081';

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [
    {
      name: 'ios',
      engine: mobile({ platform: 'ios' }),
      app: {
        // ios.bundleIdentifier from app.json. Install a development build on the
        // booted simulator first (`npx expo run:ios`); Expo Go can't load Clerk's native components.
        bundleId: 'com.acme.mobile',
        // Open the dev build straight onto the Metro server, with the dev menu out of the way.
        launchArguments: [
          '--initialUrl', `http://localhost:${metroPort}`,
          '-EXDevMenuShowsAtLaunch', 'NO',
          '-EXDevMenuIsOnboardingFinished', 'YES',
          '-EXDevMenuShowFloatingActionButton', 'NO',
        ],
        command: {
          executable: 'npx',
          args: ['expo', 'start', '--port', metroPort],
          inheritEnv: ['EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY'],
          startupTimeout: 120_000,
          log: '.e2e/logs/metro.log',
        },
        readyUrl: `http://localhost:${metroPort}/status`,
      },
    },
  ],
  // One worker per simulator; Clerk's session lives in the simulator keychain.
  workers: 1,
} satisfies E2EConfig;
