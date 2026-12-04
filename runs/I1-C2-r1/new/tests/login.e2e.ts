import { test, describe } from '@e2e-dev/mobile';
import { expect, credentials } from 'e2e';

describe('login', { platforms: ['ios'], tags: ['auth'] }, () => {
  const labels = { email: 'Email', password: 'Password', submit: 'Log in' };
  const shortPassword = 'short12'; // 7 characters: one below the 8-character minimum

  test.beforeEach(async ({ app, screen }) => {
    await app.open();
    // First launch waits for Metro to bundle the app.
    await screen.getByRole('heading', labels.submit).waitFor({ timeout: 60_000 });
  });

  test('signs in with a valid email and password', async ({ screen }) => {
    const user = credentials.user('user');

    await screen.getByLabel(labels.email).fill(user.username);
    await screen.getByLabel(labels.password).fill(user.password);
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByText(`Welcome back, ${user.username}`)).toBeVisible();
    await expect(screen.getByRole('heading', labels.submit)).toBeHidden();
  });

  test('stays on the login screen when the password is too short', async ({ screen }) => {
    const user = credentials.user('user');

    await screen.getByLabel(labels.email).fill(user.username);
    await screen.getByLabel(labels.password).fill(shortPassword);
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.submit)).toBeVisible();
    await expect(screen.getByText(`Welcome back, ${user.username}`)).toBeHidden();
  });
});
