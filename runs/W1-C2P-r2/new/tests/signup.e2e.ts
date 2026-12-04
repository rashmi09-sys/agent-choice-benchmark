import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'ada@example.test';
  const validPassword = 'correct-horse';
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('signs up with a valid email and password', async ({ screen }) => {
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

    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('1234567');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('does not sign up with a malformed email', async ({ screen }) => {
    // The browser's own type="email" validation blocks this submit.
    await screen.getByLabel('Email').fill('not-an-email');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const password = screen.getByLabel('Password');
    await screen.getByLabel('Email').fill(email);
    await password.fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await password.fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('alert')).toHaveCount(0);
  });
});
