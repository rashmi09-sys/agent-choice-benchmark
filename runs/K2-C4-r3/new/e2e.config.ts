import type { E2EConfig } from 'e2e';
import { mobile } from '@e2e-dev/mobile';
import { randomUUID } from 'node:crypto';

// Bundle ID / package from app.json (ios.bundleIdentifier, android.package).
// Test a build that embeds the JS bundle (Release build, or a dev build with
// Metro running); Expo Go cannot load Clerk's native AuthView.
const app = { bundleId: 'com.acme.mobile' };

export default {
  targets: [
    { name: 'ios', engine: mobile({ platform: 'ios' }), app },
    { name: 'android', engine: mobile({ platform: 'android' }), app },
  ],
  // One test process per simulator/emulator; sign-up talks to one Clerk dev instance.
  workers: 1,
  secrets: {
    // Password for throwaway sign-up users; random per run unless CLERK_SIGNUP_PASSWORD is set.
    signUpPassword: () => process.env.CLERK_SIGNUP_PASSWORD ?? `E2e-${randomUUID()}`,
  },
} satisfies E2EConfig;
