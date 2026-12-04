import { test, expect } from '@playwright/test';

const VALID_EMAIL = 'new.user@example.com';
const VALID_PASSWORD = 'correct-horse-battery';

test.describe('Signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('valid email and password signs the user in and shows settings', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeHidden();
  });

  test('email without "@" shows an email error and stays on signup', async ({ page }) => {
    // type="email" would block native submission of an invalid address, so
    // bypass browser validation to exercise the app's own check.
    await page.locator('form').evaluate(form => form.setAttribute('novalidate', ''));
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('empty form shows an email error', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeHidden();
  });

  test('password shorter than 8 characters shows a password error', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short12');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeHidden();
  });

  test('password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });

  test('pressing Enter in the password field submits the form', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('fixing an invalid submission lets the user sign up', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByRole('alert').waitFor();

    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });
});
