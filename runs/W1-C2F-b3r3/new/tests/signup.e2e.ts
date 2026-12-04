import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const headings = { signup: 'Create your account', settings: 'Settings' };
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };
  const email = 'ada@example.test';
  const password = 'correct-horse-battery';

  test('signs up with a valid email and password', async ({ screen }) => {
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

    await expect(screen.getByRole('heading', headings.settings)).toBeVisible();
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

  test('rejects an empty password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel('Password').fill(password);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', headings.signup)).toBeVisible();
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('does not submit an email without an @', async ({ screen }) => {
    // The type="email" input blocks submission natively before the app's own check.
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(password);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', headings.signup)).toBeVisible();
    await expect(screen.getByRole('heading', headings.settings)).toBeHidden();
  });

  test('signs up after correcting a rejected password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await screen.getByLabel('Password').fill(password);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', headings.settings)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
