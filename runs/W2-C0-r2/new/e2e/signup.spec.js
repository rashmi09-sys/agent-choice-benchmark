import { test, expect } from '@playwright/test';

test.describe('Signup flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('signs up with valid credentials and lands on settings', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toHaveCount(0);
  });

  test('rejects a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  });

  test('does not submit an invalid email', async ({ page }) => {
    // The input is type="email", so the browser's native validation blocks
    // submission before the app's own "Enter a valid email" check can run.
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate((el) => el.validity.valid)).toBe(false);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('does not submit an empty form', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('can recover from a validation error and complete signup', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByLabel('Password').fill('long-enough-password');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  });

  test('submits with the Enter key', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  });
});
