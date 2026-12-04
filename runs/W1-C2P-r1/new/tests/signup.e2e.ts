import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const labels = {
    signupHeading: 'Create your account',
    settingsHeading: 'Settings',
    email: 'Email',
    password: 'Password',
    submit: 'Sign up',
  };
  const email = 'ada@example.test';
  const validPassword = 'correct-horse';
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('creates an account and shows the settings screen', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill(validPassword);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', labels.signupHeading)).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('12345678');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('1234567');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toHaveCount(0);
  });

  test('rejects an empty password', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', labels.settingsHeading)).toHaveCount(0);
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel(labels.password).fill(validPassword);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', labels.settingsHeading)).toHaveCount(0);
  });

  test('does not sign up with an email missing the @ sign', async ({ screen }) => {
    // The browser's own type="email" validation blocks this submit before the app's check runs.
    await screen.getByLabel(labels.email).fill('ada.example.test');
    await screen.getByLabel(labels.password).fill(validPassword);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toHaveCount(0);
  });

  test('signs up after a rejected attempt is corrected', async ({ screen }) => {
    const passwordError = screen.getByRole('alert').filter({ hasText: errors.password });
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('short');
    await screen.getByRole('button', labels.submit).tap();
    await passwordError.waitFor();

    await screen.getByLabel(labels.password).fill(validPassword);
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
