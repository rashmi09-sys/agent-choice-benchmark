import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';

// Bundle id / package name come from app.json (ios.bundleIdentifier, android.package).
// The app must already be installed on a booted simulator/emulator as a development
// or release build (Expo Go can't load Clerk's native AuthView).
const app = { bundleId: 'com.acme.mobile' };

export default {
  targets: [
    { name: 'ios', engine: mobile({ platform: 'ios' }), app },
    { name: 'android', engine: mobile({ platform: 'android' }), app },
  ],
  // One test process per simulator/emulator.
  workers: 1,
  // Deterministic tests only: no model is configured, so tests use `screen.*`, not `agent.*`.
} satisfies E2EConfig;
