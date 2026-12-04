import { test, expect } from '@playwright/test';

async function signUp(page, email = 'jane@example.com') {
  await page.goto('/');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('supersecret');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
}

test('settings page shows the signed-in user', async ({ page }) => {
  await signUp(page);
  await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  await expect(page.getByLabel('Display name')).toHaveValue('');
});

test('saving display name shows confirmation, editing clears it', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await signUp(page);
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByLabel('Display name').fill('Jane');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.getByLabel('Display name').fill('Jane D');
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.screenshot({ path: 'test-results/settings.png' });
  expect(errors).toEqual([]);
});
