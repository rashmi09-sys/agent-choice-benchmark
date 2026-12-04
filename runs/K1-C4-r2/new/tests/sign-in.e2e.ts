import { afterAll, beforeAll, test } from '@e2e-dev/mobile';
import { expect } from 'e2e';
import { createTestUser, deleteTestUser, type TestUser } from './clerk-test-user';

let user: TestUser | undefined;

beforeAll(async () => {
  user = await createTestUser();
});

afterAll(async () => {
  await deleteTestUser(user);
});

test('signs in with an email code through AuthView', { platforms: ['ios'] }, async ({ app, device, screen }) => {
  // Clerk's token cache lives in the keychain, which app.clearState() keeps.
  // Clear it so the app starts signed out and shows AuthView.
  await device.clearKeychain();
  await app.open();

  // The first launch waits for Metro to bundle the app, so allow extra time.
  const identifier = screen.getByTestId('clerk.auth.start.identifier');
  await expect(identifier).toBeVisible({ timeout: 120_000 });
  await identifier.fill(user!.email);
  await screen.getByTestId('clerk.auth.start.continue').tap();

  const code = screen.getByTestId('clerk.auth.signIn.code');
  await expect(code).toBeVisible({ timeout: 20_000 });
  await code.fill('424242'); // Clerk's fixed code for +clerk_test addresses

  const welcome = screen.getByTestId('home.welcome');
  await expect(welcome).toBeVisible({ timeout: 30_000 });
  await expect(welcome).toContainText(user!.email);
  await expect(screen.getByTestId('clerk.userButton.profile')).toBeVisible();
});
