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

  test('valid details sign the user in and open settings', async ({ page }) => {
    await page.getByLabel('Email').fill('new.user@example.com');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText('Signed in as new.user@example.com')).toBeVisible();
  });

  test('an email without @ is rejected', async ({ page }) => {
    // type="email" would trigger native browser validation; bypass it so the app's own check runs.
    await page.locator('form').evaluate(form => { form.noValidate = true; });
    await page.getByLabel('Email').fill('not-an-email');
    await page.getByLabel('Password').fill('correct-horse');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('a password shorter than 8 characters is rejected', async ({ page }) => {
    await page.getByLabel('Email').fill('new.user@example.com');
    await page.getByLabel('Password').fill('short12');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('a password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill('new.user@example.com');
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('empty submission shows the email error first', async ({ page }) => {
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
  });

  test('fixing an error and resubmitting completes signup', async ({ page }) => {
    await page.getByLabel('Email').fill('new.user@example.com');
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByRole('alert').waitFor();

    await page.getByLabel('Password').fill('long-enough-pw');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText('Signed in as new.user@example.com')).toBeVisible();
  });
});
