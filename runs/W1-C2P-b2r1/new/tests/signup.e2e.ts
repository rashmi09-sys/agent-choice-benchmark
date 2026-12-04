import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

// No model is configured in e2e.config.ts, so these tests use exact
// screen actions rather than agent.act.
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
  const messages = {
    invalidEmail: 'Enter a valid email',
    shortPassword: 'Password must be at least 8 characters',
  };
  const email = 'ada@example.test';
  const password = 'correct-horse-battery';

  test('creates an account and lands on settings', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill(password);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeHidden();
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('12345678');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects an empty email', async ({ screen }) => {
    await screen.getByLabel(labels.password).fill(password);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.invalidEmail);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('does not sign up with an email missing @', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill('ada.example.test');
    await screen.getByLabel(labels.password).fill(password);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('rejects a 7-character password', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('1234567');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.shortPassword);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('rejects an empty password', async ({ screen }) => {
    await screen.getByLabel(labels.email).fill(email);

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(messages.shortPassword);
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('signs up after fixing a rejected password', async ({ screen }) => {
    const alert = screen.getByRole('alert');
    await screen.getByLabel(labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('short');
    await screen.getByRole('button', labels.submit).tap();
    await alert.filter({ hasText: messages.shortPassword }).waitFor();

    await screen.getByLabel(labels.password).fill(password);
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(alert).toBeHidden();
  });
});
