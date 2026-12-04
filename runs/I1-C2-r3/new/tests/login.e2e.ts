import { describe, test } from '@e2e-dev/mobile';
import { credentials, expect } from 'e2e';

describe('login', { platforms: ['ios'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    // Simulator-only: start every test signed out on a fresh login screen.
    await app.clearState();
    await app.open();
    // The first launch waits for Metro to bundle the app.
    await screen.getByRole('heading', 'Log in').waitFor({ timeout: 60_000 });
  });

  const member = credentials.user('member');
  const labels = { email: 'Email', password: 'Password', submit: 'Log in' };

  test('signs in with a valid email and password', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(member.username);
    await screen.getByLabel(labels.password).fill(member.password);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByText(`Welcome back, ${member.username}`)).toBeVisible();
    await expect(screen.getByRole('button', labels.submit)).toHaveCount(0);
  });

  test('rejects a password shorter than 8 characters', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(member.username);
    await screen.getByLabel(labels.password).fill('short12');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('button', labels.submit)).toBeVisible();
    await expect(screen.getByText(`Welcome back, ${member.username}`)).toHaveCount(0);
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel(labels.password).fill(member.password);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('button', labels.submit)).toBeVisible();
    await expect(screen.getByText(/^Welcome back/)).toHaveCount(0);
  });
});
