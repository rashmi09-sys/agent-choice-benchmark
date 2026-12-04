import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app, screen }) => {
    await app.open('/');
    await screen.getByRole('heading', 'Create your account').waitFor();
  });

  const validEmail = 'ada@example.test';
  const validPassword = 'correct-horse';
  const messages = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('signs up with a valid email and password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(validEmail);
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${validEmail}`)).toBeVisible();
    await expect(screen.getByRole('heading', 'Create your account')).toBeHidden();
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(validEmail);
    await screen.getByLabel('Password').fill('12345678');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByText(`Signed in as ${validEmail}`)).toBeVisible();
  });

  test('rejects an empty submission', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.email);
    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
  });

  // The field is type="email", so the browser's own validation blocks the
  // submit before the app's handler runs: no app message, no signup.
  test('blocks an email without an @', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Create your account')).toBeVisible();
    await expect(screen.getByLabel('Email')).toHaveValue('ada.example.test');
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(validEmail);
    await screen.getByLabel('Password').fill('1234567');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.password);
    await expect(screen.getByRole('heading', 'Settings')).toBeHidden();
    await expect(screen.getByLabel('Email')).toHaveValue(validEmail);
  });

  test('signs up after a rejected attempt', async ({ screen }) => {
    const password = screen.getByLabel('Password');
    await screen.getByLabel('Email').fill(validEmail);
    await password.fill('short');
    await screen.getByRole('button', 'Sign up').tap();
    await screen.getByRole('alert').filter({ hasText: messages.password }).waitFor();

    await password.fill(validPassword);
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByText(`Signed in as ${validEmail}`)).toBeVisible();
    await expect(screen.getByRole('alert')).toBeHidden();
  });
});
