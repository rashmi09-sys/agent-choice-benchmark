import { test, expect } from 'e2e';

test.describe('signup', { tags: ['signup'] }, () => {
  test.beforeEach(async ({ app }) => {
    await app.open('/');
  });

  const email = 'new.user@example.com';
  const labels = {
    signupHeading: 'Create your account',
    settingsHeading: 'Settings',
    email: 'Email',
    password: 'Password',
    submit: 'Sign up',
  };
  const errors = {
    email: 'Enter a valid email',
    password: 'Password must be at least 8 characters',
  };

  test('signs up with a valid email and password', async ({ screen }) => {
    await screen.getByRole('textbox', labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('correct-horse');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeHidden();
  });

  test('accepts a password of exactly 8 characters', async ({ screen }) => {
    await screen.getByRole('textbox', labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('12345678');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('rejects a password of 7 characters', async ({ screen }) => {
    await screen.getByRole('textbox', labels.email).fill(email);
    await screen.getByLabel(labels.password).fill('1234567');

    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.password);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('rejects an empty submission', async ({ screen }) => {
    // An exact interaction: the empty submit is the point of the test.
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('alert')).toHaveText(errors.email);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('blocks an email without an @', async ({ screen, browser }) => {
    await screen.getByRole('textbox', labels.email).fill('not-an-email');
    await screen.getByLabel(labels.password).fill('correct-horse');

    await screen.getByRole('button', labels.submit).tap();

    // The browser's own type="email" validation stops the submit before the
    // app's handler runs, so the field reports invalid and no account is made.
    await expect
      .poll(() => browser.evaluate(() => (document.querySelector('input[type="email"]') as HTMLInputElement).validity.valid))
      .toBe(false);
    await expect(screen.getByRole('heading', labels.signupHeading)).toBeVisible();
    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeHidden();
  });

  test('signs up after fixing a rejected password', async ({ screen }) => {
    const password = screen.getByLabel(labels.password);
    await screen.getByRole('textbox', labels.email).fill(email);
    await password.fill('short');
    await screen.getByRole('button', labels.submit).tap();
    await screen.getByRole('alert').filter({ hasText: errors.password }).waitFor();

    await password.fill('long-enough-password');
    await screen.getByRole('button', labels.submit).tap();

    await expect(screen.getByRole('heading', labels.settingsHeading)).toBeVisible();
    await expect(screen.getByText(`Signed in as ${email}`)).toBeVisible();
  });
});
