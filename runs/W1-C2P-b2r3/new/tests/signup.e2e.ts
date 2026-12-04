import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'ada@example.test';
  const validPassword = 'correct-horse';
  const signupHeading = 'Create your account';

  test('signs up with a valid email and password', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', 'Settings')).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password shorter than 8 characters', async ({ screen }) => {
    await screen.getByLabel('Email').fill(email);
    await screen.getByLabel('Password').fill('short12');

    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
  });

  test('rejects an email without an @', async ({ screen }) => {
    await screen.getByLabel('Email').fill('ada.example.test');
    await screen.getByLabel('Password').fill(validPassword);

    await screen.getByRole('button', 'Sign up').tap();

    // The native type="email" check blocks the submit before the app's own message.
    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });

  test('does not sign up with an empty form', async ({ screen }) => {
    await screen.getByRole('button', 'Sign up').tap();

    await expect(screen.getByRole('heading', signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', 'Settings')).toHaveCount(0);
  });
});
