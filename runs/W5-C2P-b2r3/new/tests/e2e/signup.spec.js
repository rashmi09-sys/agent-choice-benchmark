import { test, expect } from '@playwright/test';

const validEmail = 'new.user@example.com';
const validPassword = 'correct-horse';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid details create the account and open settings', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
  });

  test('a password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('an empty email shows an email error', async ({ page }) => {
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('a malformed email is blocked before submit', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate((el) => el.validity.typeMismatch)).toBe(true);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('a password shorter than 8 characters shows a password error', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('1234567');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });
});
