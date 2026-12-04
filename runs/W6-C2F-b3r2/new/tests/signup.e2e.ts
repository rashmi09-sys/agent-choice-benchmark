import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'ada@example.com';
  const password = 'correct-horse';
  const messages = {
    invalidEmail: 'Enter a valid email',
    shortPassword: 'Password must be at least 8 characters',
  };

  test('creates an account and lands on settings', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill(password);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Create your account')).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('12345678');

    await screen.getByRole('button', 'Sign up').tap();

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

  test('rejects an empty submission', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.invalidEmail);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an email without an @', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.com');
    await screen.getByLabel('Password').fill(password);

    await screen.getByRole('button', 'Sign up').tap();

    // The email input's native validation blocks submission before the app runs.
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const alert = screen.getByRole('alert');
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await alert.filter({ hasText: messages.shortPassword }).waitFor();

    await screen.getByLabel('Password').fill(password);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(alert).toHaveCount(0);
  });
});
