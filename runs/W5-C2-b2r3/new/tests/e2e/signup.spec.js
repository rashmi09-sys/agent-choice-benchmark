import { test, expect } from '@playwright/test';

test.describe('signup flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('signs up with valid credentials and lands on settings', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Signed in as ada@example.com')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toHaveCount(0);
  });

  test('rejects a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('blocks submission of an invalid email', async ({ page }) => {
    // The input is type="email", so the browser's own validation stops the
    // submit before the app's "Enter a valid email" check can run.
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate((el) => el.validity.valid)).toBe(false);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('can fix a validation error and then sign up', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByLabel('Password').fill('long-enough');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Signed in as ada@example.com')).toBeVisible();
  });

  test('signed-up user can save a display name in settings', async ({ page }) => {
    await page.getByLabel('Email').fill('ada@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await page.getByLabel('Display name').fill('Ada');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Saved');
  });
});
