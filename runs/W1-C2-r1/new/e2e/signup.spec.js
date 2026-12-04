import { test, expect } from '@playwright/test';

const VALID_EMAIL = 'new.user@example.com';
const VALID_PASSWORD = 'correct-horse-battery';

test.describe('Signup flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('signs up with valid details and lands on settings', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('rejects an email without an @', async ({ page }) => {
    // The input is type="email"; disable native constraint validation so the
    // app's own validation message is exercised.
    await page.locator('form').evaluate(form => form.setAttribute('novalidate', ''));
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('rejects an empty submission', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('rejects a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('1234567');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('can recover from a validation error and sign up', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });
});
