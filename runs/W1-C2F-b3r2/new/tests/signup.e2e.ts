import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const email = 'alice@example.com';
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
    await expect(screen.getByRole('heading', 'Create your account')).toBeHidden();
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
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects an empty submission', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects an empty email with a valid password', async ({ screen }) => {
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('blocks an email without an @ sign', async ({ screen }) => {
    // The field is type="email", so the browser's own validation stops the
    // submit before the app runs; either way no account is created.
    await screen.getByLabel('Email').fill('alice.example.com');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const password = screen.getByLabel('Password');
    await screen.getByLabel('Email').fill(email);
    await password.fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await password.fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
