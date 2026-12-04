import { test, expect } from '@playwright/test';

test.describe('Signup flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('successful signup lands on Settings showing the signed-in email', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign up' })).toHaveCount(0);
  });

  test('pressing Enter submits the form', async ({ page }) => {
    await page.getByLabel('Email').fill('enter@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByText('Signed in as enter@example.com')).toBeVisible();
  });

  test('empty email shows a validation error', async ({ page }) => {
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('malformed email is blocked by native email validation', async ({ page }) => {
    // <input type="email"> rejects this before the app's own check runs.
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Sign up' }).click();

    const valid = await page.getByLabel('Email').evaluate(el => el.checkValidity());
    expect(valid).toBe(false);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('short password shows a validation error', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('exactly 8-character password is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill('edge@example.com');
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Signed in as edge@example.com')).toBeVisible();
  });

  test('user can correct an error and then sign up', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await page.getByLabel('Password').fill('much-longer-password');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('new user can save a display name after signing up', async ({ page }) => {
    await page.getByLabel('Email').fill('jane@example.com');
    await page.getByLabel('Password').fill('password123');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await page.getByLabel('Display name').fill('Jane');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Saved');

    await page.getByLabel('Display name').fill('Jane D');
    await expect(page.getByRole('status')).toHaveCount(0);
  });
});
