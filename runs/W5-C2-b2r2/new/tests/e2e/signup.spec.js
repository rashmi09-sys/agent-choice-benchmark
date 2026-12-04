import { test, expect } from '@playwright/test';

const VALID_EMAIL = 'new.user@example.com';
const VALID_PASSWORD = 'correct-horse-9';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid details create the account and open settings', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });

  test('pressing Enter in the password field submits the form', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('a password shorter than 8 characters is rejected', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short7!');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('a password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('an email without @ is blocked from submitting', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    // The browser's type="email" validation stops the submit before the app's own check runs.
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    expect(await email.evaluate(el => el.validity.valid)).toBe(false);
  });

  test('an empty form does not sign the user up', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('fixing a short password after an error completes signup', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByRole('alert').waitFor();
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });
});
