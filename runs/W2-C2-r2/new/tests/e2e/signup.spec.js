import { test, expect } from '@playwright/test';

test.describe('Signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the signup form', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible();
  });

  test('valid signup lands on settings signed in as the new user', async ({ page }) => {
    const email = `user-${Date.now()}@example.com`;
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('eight@example.com');
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('empty email shows a validation error and stays on signup', async ({ page }) => {
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('malformed email is blocked by the browser and does not sign up', async ({ page }) => {
    // The input is type="email", so native constraint validation blocks submission.
    const emailInput = page.getByLabel('Email');
    await emailInput.fill('not-an-email');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await emailInput.evaluate(el => el.validity.valid)).toBe(false);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('short password shows a validation error and stays on signup', async ({ page }) => {
    await page.getByLabel('Email').fill('short@example.com');
    await page.getByLabel('Password').fill('1234567');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('submitting with Enter signs up', async ({ page }) => {
    await page.getByLabel('Email').fill('enter@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByText('Signed in as enter@example.com')).toBeVisible();
  });
});
