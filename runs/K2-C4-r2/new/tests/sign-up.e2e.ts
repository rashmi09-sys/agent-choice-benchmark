import { describe, expect } from 'e2e';
import { test } from './fixtures.ts';

// Clerk's prebuilt native components expose stable identifiers
// (accessibility identifiers on iOS, test tags on Android).
const ids = {
  identifier: 'clerk.auth.start.identifier',
  startContinue: 'clerk.auth.start.continue',
  password: 'clerk.auth.signUp.password',
  signUpContinue: 'clerk.auth.signUp.continue',
  code: 'clerk.auth.signUp.code',
};

// Clerk test-mode verification code for +clerk_test addresses.
const TEST_CODE = '424242';

// Set this when the Clerk instance requires a password on sign-up
// (Dashboard > User & authentication > Password). Leave unset for email-code-only sign-up.
const signUpPassword = process.env.CLERK_TEST_SIGN_UP_PASSWORD;

describe('sign-up', { tags: ['auth', 'sign-up'] }, () => {
  test('signs up a new user with an email code', async ({ screen, signedOutApp, newUserEmail }) => {
    void signedOutApp;
    const welcome = screen.getByText(`Welcome, ${newUserEmail}`);

    await screen.getByTestId(ids.identifier).fill(newUserEmail);
    await screen.getByTestId(ids.startContinue).tap();
    if (signUpPassword) {
      await screen.getByTestId(ids.password).waitFor({ timeout: 20_000 });
      await screen.getByTestId(ids.password).fill(signUpPassword);
      await screen.getByTestId(ids.signUpContinue).tap();
    }
    await screen.getByTestId(ids.code).waitFor({ timeout: 20_000 });
    await screen.getByTestId(ids.code).fill(TEST_CODE);

    // app/index.tsx shows "Welcome, <email>" once the new user is signed in.
    await expect(welcome).toBeVisible({ timeout: 30_000 });
  });
});
