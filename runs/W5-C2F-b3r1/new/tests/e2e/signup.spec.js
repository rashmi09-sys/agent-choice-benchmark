import { test, expect } from '@playwright/test';

const VALID_EMAIL = 'new.user@example.com';
const VALID_PASSWORD = 'correct-horse-battery';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid details sign the user in and open settings', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${VALID_EMAIL}`)).toBeVisible();
  });

  test('empty email shows an email error', async ({ page }) => {
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('malformed email is blocked by the browser', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(VALID_PASSWORD);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    expect(await email.evaluate(el => el.validity.valid)).toBe(false);
  });

  test('password shorter than 8 characters shows a password error', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('short12');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(VALID_EMAIL);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });
});
