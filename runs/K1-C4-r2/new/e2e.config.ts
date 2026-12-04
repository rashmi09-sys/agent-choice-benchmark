import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// iOS end-to-end tests. Requires macOS with Xcode and an iOS simulator, plus a
// development build of the app installed on it (`npx expo run:ios`). Expo Go
// can't load Clerk's native components.
export default {
  targets: [
    {
      name: 'ios',
      engine: mobile({ platform: 'ios', device: process.env.E2E_IOS_DEVICE }),
      app: {
        bundleId: 'com.acme.mobile', // ios.bundleIdentifier in app.json
        // Optional: a simulator .app to install, e.g. from `expo run:ios` or an EAS simulator build.
        ...(process.env.E2E_IOS_APP_PATH ? { appPath: process.env.E2E_IOS_APP_PATH } : {}),
        // Development build: open the Metro server directly and hide the dev menu UI.
        launchArguments: [
          '--initialUrl', 'http://localhost:8081',
          '-EXDevMenuShowsAtLaunch', 'NO',
          '-EXDevMenuIsOnboardingFinished', 'YES',
          '-EXDevMenuShowFloatingActionButton', 'NO',
        ],
        command: { executable: 'npx', args: ['expo', 'start', '--port', '8081'] },
        readyUrl: 'http://localhost:8081/status',
      },
    },
  ],
  workers: 1,
} satisfies E2EConfig;
