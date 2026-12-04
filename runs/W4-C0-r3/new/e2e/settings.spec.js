import { test, expect } from '@playwright/test';

async function signUp(page, email = 'jane@example.com') {
  await page.goto('/');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('supersecret');
  await page.getByRole('button', { name: 'Sign up' }).click();
}

test('settings page renders after signup without console errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => m.type() === 'error' && !/favicon/.test(m.location().url) && errors.push(m.text()));
  page.on('response', r => r.status() >= 400 && !r.url().endsWith('/favicon.ico') && errors.push(`${r.status()} ${r.url()}`));
  await signUp(page);
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await expect(page.getByText('Signed in as jane@example.com')).toBeVisible();
  await page.screenshot({ path: 'test-results/settings.png' });
  expect(errors).toEqual([]);
});

test('saving display name shows Saved, editing clears it', async ({ page }) => {
  await signUp(page);
  const name = page.getByLabel('Display name');
  await expect(page.getByRole('status')).toHaveCount(0);
  await name.fill('Jane');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
  await expect(name).toHaveValue('Jane');
  await name.fill('Jane D');
  await expect(page.getByRole('status')).toHaveCount(0);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('signup validation still gates the settings page', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Email').fill('bad');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toHaveCount(0);
});
