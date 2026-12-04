import { test, expect } from '@playwright/test';

const validEmail = 'new.user@example.com';
const validPassword = 'correct-horse-1';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('signs up with valid details and lands on settings', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
  });

  test('rejects an empty email', async ({ page }) => {
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('blocks a malformed email with browser validation', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate(el => el.validity.typeMismatch)).toBe(true);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('rejects a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('short12');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('accepts a password of exactly 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('replaces the email error once the email is fixed', async ({ page }) => {
    await page.getByLabel('Password').fill('short');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await page.getByText('Enter a valid email').waitFor();

    await page.getByLabel('Email').fill(validEmail);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
  });
});
