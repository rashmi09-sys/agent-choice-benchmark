import { test, expect } from 'e2e';
import type { Screen } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const email = 'ada@example.test';
  const validPassword = 'correct-horse'; // 13 characters
  const messages = {
    invalidEmail: 'Enter a valid email',
    shortPassword: 'Password must be at least 8 characters',
  };

  async function submitSignup(screen: Screen, values: { email: string; password: string }) {
    if (values.email) await screen.getByLabel('Email').fill(values.email);
    if (values.password) await screen.getByLabel('Password').fill(values.password);
    await screen.getByRole('button', 'Sign up').tap();
  }

  test('signs up with a valid email and password', async ({ screen }) => {
    await submitSignup(screen, { email, password: validPassword });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Create your account')).toBeHidden();
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await submitSignup(screen, { email, password: '12345678' });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await submitSignup(screen, { email, password: '1234567' });

    await expect(screen.getByRole('alert')).toHaveText(messages.shortPassword);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects an empty password', async ({ screen }) => {
    await submitSignup(screen, { email, password: '' });

    await expect(screen.getByRole('alert')).toHaveText(messages.shortPassword);
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects an empty email', async ({ screen }) => {
    await submitSignup(screen, { email: '', password: validPassword });

    await expect(screen.getByRole('alert')).toHaveText(messages.invalidEmail);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('does not submit an email without an @', async ({ screen }) => {
    // The email input's native validation blocks the submit before the app runs.
    await submitSignup(screen, { email: 'ada.example.test', password: validPassword });

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByLabel('Email')).toHaveValue('ada.example.test');
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('signs up after fixing a rejected password', async ({ screen }) => {
    await submitSignup(screen, { email, password: 'short' });
    await screen.getByRole('alert').filter({ hasText: messages.shortPassword }).waitFor();

    await submitSignup(screen, { email, password: validPassword });

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
