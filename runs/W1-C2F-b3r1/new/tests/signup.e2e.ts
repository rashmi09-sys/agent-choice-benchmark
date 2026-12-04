import { test, expect } from 'e2e';
import type { Screen } from 'e2e';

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

  async function submitSignup(screen: Screen, values: { email: string; password: string }) {
    if (values.email) await screen.getByLabel('Email').fill(values.email);
    if (values.password) await screen.getByLabel('Password').fill(values.password);
    await screen.getByRole('button', 'Sign up').tap();
  }

  test('creates the account and opens settings for that email', async ({ screen }) => {
    await submitSignup(screen, { email, password: validPassword });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Create your account')).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await submitSignup(screen, { email, password: '12345678' });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await submitSignup(screen, { email, password: '1234567' });

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty password', async ({ screen }) => {
    await submitSignup(screen, { email, password: '' });

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('rejects an empty email', async ({ screen }) => {
    await submitSignup(screen, { email: '', password: validPassword });

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('does not sign up with an email missing the @', async ({ screen }) => {
    await submitSignup(screen, { email: 'ada.example.test', password: validPassword });

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
    await expect(screen.getByLabel('Email')).toHaveValue('ada.example.test');
  });

  test('signs up after fixing a rejected password', async ({ screen }) => {
    await submitSignup(screen, { email, password: 'short' });
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await submitSignup(screen, { email: '', password: validPassword });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
