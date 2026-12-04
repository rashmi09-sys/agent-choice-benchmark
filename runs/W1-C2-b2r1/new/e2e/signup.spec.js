import { test, expect } from '@playwright/test';

const VALID_EMAIL = 'new.user@example.com';
const VALID_PASSWORD = 'correct-horse-1';

test.describe('Signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the signup form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeEmpty();
    await expect(page.getByLabel('Password')).toBeEmpty();
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible();
  });

  test('signing up with valid details lands on Settings', async ({ page }) => {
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

  test('rejects an email without an @', async ({ page }) => {
    // The input is type="email", so the browser's native validation blocks submission
    // before the app's own check runs.
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    expect(await email.evaluate((el) => el.validity.valid)).toBe(false);
  });

  test('shows an error when the email is empty', async ({ page }) => {
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('shows an error when the password is shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short7!');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('succeeds after correcting a validation error', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByRole('alert').waitFor();

    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });
});
