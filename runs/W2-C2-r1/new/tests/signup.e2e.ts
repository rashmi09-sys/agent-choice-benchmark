import { test, expect } from 'e2e';

// No model is configured in e2e.config.ts, so these tests drive the form
// with exact screen actions instead of agent.act.
test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const email = 'ada@example.com';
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

  test('rejects an empty submission', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an email without an @', async ({ screen }) => {
    // The input is type="email", so the browser's own validation blocks this
    // submit before the app's handler runs; the user stays on the form.
    await screen.getByLabel('Email').fill('ada.example.com');
    await screen.getByLabel('Password').fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const alert = screen.getByRole('alert');
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await alert.filter({ hasText: errors.password }).waitFor();

    await screen.getByLabel('Password').fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(alert).toHaveCount(0);
  });
});
