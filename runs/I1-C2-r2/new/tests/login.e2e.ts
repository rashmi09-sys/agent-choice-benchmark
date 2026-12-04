import { test } from '@e2e-dev/mobile';
import { describe, expect, credentials } from 'e2e';

describe('login', { platforms: ['ios'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    // Every test starts signed out on a freshly launched app.
    await app.clearState();
    await app.open();
    // The first launch waits for Metro to bundle the app.
    await screen.getByRole('heading', 'Log in').waitFor({ timeout: 60_000 });
  });

  const shortPassword = 'short12'; // 7 characters: one below the minimum

  test('signs in with an email and a valid password', async ({ screen }) => {
    const member = credentials.user('member');
    await screen.getByRole('textbox', 'Email').fill(member.username);
    await screen.getByRole('textbox', 'Password').fill(member.password);
    await screen.getByRole('button', 'Log in').tap();

    await expect(screen.getByText(`Welcome back, ${member.username}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Log in')).toBeHidden();
  });

  test('stays on the login screen when the password is shorter than 8 characters', async ({ screen }) => {
    const member = credentials.user('member');
    await screen.getByRole('textbox', 'Email').fill(member.username);
    await screen.getByRole('textbox', 'Password').fill(shortPassword);
    await screen.getByRole('button', 'Log in').tap();

    await expect(screen.getByRole('heading', 'Log in')).toBeVisible();
    await expect(screen.getByText(/^Welcome back/)).toBeHidden();
  });

  test('stays on the login screen when the email is empty', async ({ screen }) => {
    const member = credentials.user('member');
    await screen.getByRole('textbox', 'Password').fill(member.password);
    await screen.getByRole('button', 'Log in').tap();

    await expect(screen.getByRole('heading', 'Log in')).toBeVisible();
    await expect(screen.getByText(/^Welcome back/)).toBeHidden();
  });
});
