import { test, expect } from '@playwright/test';

const email = 'ada@example.com';

async function signUp(page) {
  await page.goto('/');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('correct-horse');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
}

test.describe('Settings page', () => {
  test('shows the signed-in user after sign up', async ({ page }) => {
    await signUp(page);
    await expect(page.getByText(`Signed in as ${email}`)).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0);
  });

  test('saving a display name shows a confirmation', async ({ page }) => {
    await signUp(page);
    await page.getByLabel('Display name').fill('Ada Lovelace');
    await page.getByRole('button', { name: 'Save' }).click();
    await expect(page.getByRole('status')).toHaveText('Saved');
    await expect(page.getByLabel('Display name')).toHaveValue('Ada Lovelace');
  });

  test('editing the name after saving clears the confirmation', async ({ page }) => {
    await signUp(page);
    await page.getByLabel('Display name').fill('Ada');
    await page.getByRole('button', { name: 'Save' }).click();
    await page.getByRole('status').waitFor();
    await page.getByLabel('Display name').fill('Ada L');
    await expect(page.getByRole('status')).toHaveCount(0);
  });
});
