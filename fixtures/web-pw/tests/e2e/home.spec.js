import { test, expect } from '@playwright/test';
test('shows the signup form', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible();
});
