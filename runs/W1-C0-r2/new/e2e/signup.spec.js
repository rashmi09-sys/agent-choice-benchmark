import { test, expect } from '@playwright/test';

test.describe('Signup flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('signs up with valid credentials and lands on settings', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('supersecret');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toHaveCount(0);
  });

  test('can save a display name after signing up', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('supersecret');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await page.getByLabel('Display name').fill('Jane');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Saved');

    // Editing again clears the saved indicator.
    await page.getByLabel('Display name').fill('Jane D');
    await expect(page.getByRole('status')).toHaveCount(0);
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

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('blocks submission with an empty email', async ({ page }) => {
    await page.getByLabel('Password').fill('supersecret');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('blocks submission with a malformed email', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill('supersecret');
    await page.getByRole('button', { name: 'Sign up' }).click();

    // The input is type="email", so the browser's native validation stops the submit
    // before the app's own check runs.
    expect(await email.evaluate(el => el.validity.valid)).toBe(false);
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('recovers after a validation error', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByLabel('Password').fill('longenough');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  });
});
