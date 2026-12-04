import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const email = 'ada@example.test';
  const password = 'correct-horse';
  const headings = { signup: 'Create your account', settings: 'Settings' };
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('creates an account and opens settings', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill(password);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', headings.settings)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', headings.signup)).toBeHidden();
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
    await expect(screen.getByRole('heading', headings.signup)).toBeVisible();
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel('Password').fill(password);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', headings.signup)).toBeVisible();
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('rejects an empty form with the email error first', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('blocks an email without an @', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(password);

    await screen.getByRole('button', 'Sign up').tap();

    // The email input's native validation stops the submit before the app runs.
    await expect(screen.getByRole('heading', headings.signup)).toBeVisible();
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('signs up after fixing a rejected password', async ({ screen }) => {
    const passwordField = screen.getByLabel('Password');
    await screen.getByLabel('Email').fill(email);
    await passwordField.fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await passwordField.fill(password);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', headings.settings)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
