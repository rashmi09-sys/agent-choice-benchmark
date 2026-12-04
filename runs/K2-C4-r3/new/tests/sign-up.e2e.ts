import { test as base } from '@e2e-dev/mobile';
import { expect, secrets } from 'e2e';
import {
  clerkIds,
  deleteClerkUserByEmail,
  TEST_VERIFICATION_CODE,
  uniqueTestEmail,
} from './clerk';

// Each test gets a run-unique +clerk_test email; the user it creates is
// deleted afterwards through the Backend API (when CLERK_SECRET_KEY is set).
const test = base.extend<{ signUpEmail: string }>({
  signUpEmail: async ({}, use) => {
    const email = uniqueTestEmail();
    try {
      await use(email);
    } finally {
      await deleteClerkUserByEmail(email);
    }
  },
});

// Set CLERK_SIGNUP_REQUIRES_PASSWORD=false if the instance uses email-code-only sign-up.
const requiresPassword = process.env.CLERK_SIGNUP_REQUIRES_PASSWORD !== 'false';

test.describe('sign-up', { platforms: ['ios', 'android'], tags: ['auth', 'sign-up'] }, () => {
  test.beforeEach(async ({ app, device, platform }) => {
    // Start signed out: the Clerk token cache lives in SecureStore (keychain on iOS).
    await app.clearState();
    if (platform === 'ios') await device.clearKeychain();
    await app.open();
  });

  test('signs up a new user with an email verification code', async ({ screen, signUpEmail }) => {
    await screen.getByTestId(clerkIds.identifier).fill(signUpEmail);
    await screen.getByTestId(clerkIds.startContinue).tap();

    if (requiresPassword) {
      const password = screen.getByTestId(clerkIds.signUpPassword);
      await password.waitFor({ timeout: 20_000 });
      await password.fill(secrets.get('signUpPassword'));
      await screen.getByTestId(clerkIds.signUpContinue).tap();
    }

    const code = screen.getByTestId(clerkIds.signUpCode);
    await code.waitFor({ timeout: 20_000 });
    await code.fill(TEST_VERIFICATION_CODE);

    // App's signed-in screen (app/index.tsx).
    await expect(screen.getByTestId('home.welcome')).toHaveText(`Welcome, ${signUpEmail}`, { timeout: 30_000 });
    await expect(screen.getByTestId(clerkIds.userButton)).toBeVisible();
  });
});
