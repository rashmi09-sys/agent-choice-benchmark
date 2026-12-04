import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'ada@example.test';
  const validPassword = 'correct-horse';
  const signupHeading = 'Create your account';
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('signs up and lands on settings', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', signupHeading)).toBeHidden();
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('12345678');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('1234567');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects an empty password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('blocks a malformed email with native validation', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('signs up after correcting a rejected password', async ({ screen }) => {
    const password = screen.getByLabel('Password');
    const signUp = screen.getByRole('button', 'Sign up');
    await screen.getByLabel('Email').fill(email);
    await password.fill('short');
    await signUp.tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await password.fill(validPassword);
    await signUp.tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
