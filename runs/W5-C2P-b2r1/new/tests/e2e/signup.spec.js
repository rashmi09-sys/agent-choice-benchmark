import { test, expect } from '@playwright/test';

const validEmail = 'new.user@example.com';
const validPassword = 'correct-horse-1';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid email and password sign the user in', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toHaveCount(0);
  });

  test('empty email shows an email error', async ({ page }) => {
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('malformed email is blocked by the browser and not submitted', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate(el => el.validity.valid)).toBe(false);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
  });

  test('password shorter than 8 characters shows a password error', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('short7!');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('password of exactly 8 characters is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('fixing an error and resubmitting completes signup', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByRole('alert').waitFor();

    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
  });
});
