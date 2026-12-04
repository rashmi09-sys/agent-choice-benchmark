import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const email = 'new.user@example.test';
  const validPassword = 'correct-horse';
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('creates the account and opens settings for the new user', async ({ screen }) => {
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

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel('Password').fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('blocks an email without @ before the form submits', async ({ screen }) => {
    // The field is type="email", so the browser's own validation stops the submit.
    await screen.getByLabel('Email').fill('not-an-email');
    await screen.getByLabel('Password').fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await screen.getByLabel('Password').fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
