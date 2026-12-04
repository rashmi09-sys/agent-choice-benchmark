import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// iOS end-to-end tests. Requires macOS with Xcode, a simulator, and a
// development build of this app installed on it (`npx expo run:ios`).
// Expo Go can't load Clerk's native AuthView.
export default {
  tests: 'e2e/**/*.e2e.ts',
  targets: [
    {
      name: 'ios',
      engine: mobile({ platform: 'ios', device: process.env.E2E_DEVICE }),
      app: { bundleId: 'com.acme.mobile' }, // app.json -> expo.ios.bundleIdentifier
    },
  ],
  workers: 1,
} satisfies E2EConfig;
