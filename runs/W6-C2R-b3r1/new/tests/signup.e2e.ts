import { test } from '@e2e-dev/web';
import { describe, expect } from 'e2e';

describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'ada@example.test';
  const validPassword = 'correct-horse-1';
  const messages = {
    invalidEmail: 'Enter a valid email',
    shortPassword: 'Password must be at least 8 characters',
  };

  test('creates an account and shows the settings page', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Create your account')).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('12345678');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('1234567');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.shortPassword);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty form', async ({ screen }) => {
    // An exact interaction: the empty submit is the point of the test.
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.invalidEmail);
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('keeps the user on the form when the email has no @', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    // The email input's native validation blocks this submit before the app's own check.
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const password = screen.getByLabel('Password');
    await screen.getByLabel('Email').fill(email);
    await password.fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: messages.shortPassword }).waitFor();

    await password.fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
