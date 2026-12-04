// Sign-up through Clerk's prebuilt native AuthView, on iOS and Android.
//
// Uses Clerk test mode (on by default in development instances): a `+clerk_test`
// email gets no real email and verifies with the code 424242.
//
// Environment:
//   CLERK_SIGN_UP_PASSWORD  set it when the instance requires a password at sign-up
//                           (Dashboard > User & authentication > Password). Leave it
//                           unset for email-code-only sign-up.
//   CLERK_SECRET_KEY        optional sk_test_* key; when set, the user each test creates
//                           is deleted afterwards so the instance stays under its
//                           100-user limit. Never commit it.
import { randomUUID } from 'node:crypto';
import { describe, test } from '@e2e-dev/mobile';
import { expect } from 'e2e';

const TEST_CODE = '424242';
const CLERK_API = 'https://api.clerk.com/v1';

// Clerk's stable identifiers for its native components (see ClerkTestTags.kt and
// ClerkAccessibilityIdentifiers.swift). Never select Clerk controls by visible text.
const ids = {
  identifier: 'clerk.auth.start.identifier',
  startContinue: 'clerk.auth.start.continue',
  password: 'clerk.auth.signUp.password',
  signUpContinue: 'clerk.auth.signUp.continue',
  code: 'clerk.auth.signUp.code',
  userButton: 'clerk.userButton.profile',
  // This app's own signed-in screen (app/index.tsx).
  welcome: 'home.welcome',
};

async function deleteClerkUser(email: string): Promise<void> {
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return;
  if (!secretKey.startsWith('sk_test_')) {
    throw new Error('CLERK_SECRET_KEY must be a development key (sk_test_*)');
  }
  const headers = { Authorization: `Bearer ${secretKey}` };
  const found = await fetch(`${CLERK_API}/users?email_address=${encodeURIComponent(email)}`, { headers });
  expect(found.status).toBe(200);
  const users = (await found.json()) as Array<{ id: string }>;
  for (const user of users) {
    const deleted = await fetch(`${CLERK_API}/users/${user.id}`, { method: 'DELETE', headers });
    expect([200, 404]).toContain(deleted.status);
  }
}

// A run-unique test-mode address, and cleanup of the user signed up with it.
const signUpTest = test.extend<{ email: string }>({
  email: async ({}, use) => {
    const email = `e2e-${randomUUID().slice(0, 8)}+clerk_test@example.com`;
    try {
      await use(email);
    } finally {
      await deleteClerkUser(email);
    }
  },
});

describe('sign-up', { platforms: ['ios', 'android'], tags: ['auth'] }, () => {
  // Start signed out: clear the app's data, and on iOS the simulator keychain, where
  // expo-secure-store keeps the Clerk session token (clearState leaves it there).
  signUpTest.beforeEach(async ({ app, device, platform }) => {
    await app.clearState();
    if (platform === 'ios') await device.clearKeychain();
    await app.open();
  });

  signUpTest('signs up a new user with an email code', async ({ email, screen }) => {
    // Cold launch plus a round trip to Clerk before AuthView renders.
    await screen.getByTestId(ids.identifier).waitFor({ timeout: 30_000 });

    await screen.getByTestId(ids.identifier).fill(email);
    await screen.getByTestId(ids.startContinue).tap();

    const password = process.env.CLERK_SIGN_UP_PASSWORD;
    if (password) {
      await screen.getByTestId(ids.password).waitFor({ timeout: 20_000 });
      await screen.getByTestId(ids.password).fill(password);
      await screen.getByTestId(ids.signUpContinue).tap();
    }

    await screen.getByTestId(ids.code).waitFor({ timeout: 20_000 });
    await screen.getByTestId(ids.code).fill(TEST_CODE);

    await expect(screen.getByTestId(ids.welcome)).toHaveText(`Welcome, ${email}`, { timeout: 30_000 });
    await expect(screen.getByTestId(ids.userButton)).toBeVisible();
  });
});
