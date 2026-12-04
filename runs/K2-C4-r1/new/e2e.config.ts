import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// UI tests for the Clerk auth flow on an iOS simulator and an Android emulator.
// Both targets launch an already-installed build of the app (a release build or a
// development build, not Expo Go: the native Clerk components don't load there).
// Build it with a development instance key (pk_test_*), never a production key.
const app = { bundleId: 'com.acme.mobile' }; // ios.bundleIdentifier / android.package in app.json

export default {
  targets: [
    { name: 'ios', engine: mobile({ platform: 'ios' }), app },
    { name: 'android', engine: mobile({ platform: 'android' }), app },
  ],
  // One test process per simulator/emulator.
  workers: 1,
} satisfies E2EConfig;
