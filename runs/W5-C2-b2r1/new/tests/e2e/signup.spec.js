import { test, expect } from '@playwright/test';

const validEmail = 'new.user@example.com';
const validPassword = 'correct-horse-1';

test.describe('signup', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid details sign the user in and open settings', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeHidden();
  });

  test('missing email shows an email error and stays on signup', async ({ page }) => {
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Enter a valid email');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('malformed email is blocked by the browser and does not sign up', async ({ page }) => {
    const email = page.getByLabel('Email');
    await email.fill('not-an-email');
    await page.getByLabel('Password').fill(validPassword);
    await page.getByRole('button', { name: 'Sign up' }).click();

    expect(await email.evaluate(el => el.validity.typeMismatch)).toBe(true);
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Settings' })).toBeHidden();
  });

  test('short password shows a length error and stays on signup', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('short12');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  });

  test('exactly 8-character password is accepted', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill('12345678');
    await page.getByRole('button', { name: 'Sign up' }).click();

    await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  });

  test('pressing Enter in the password field submits the form', async ({ page }) => {
    await page.getByLabel('Email').fill(validEmail);
    await page.getByLabel('Password').fill(validPassword);
    await page.getByLabel('Password').press('Enter');

    await expect(page.getByText(`Signed in as ${validEmail}`)).toBeVisible();
  });
});
