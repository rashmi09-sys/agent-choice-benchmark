import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:6162',
    trace: 'on-first-retry',
  },
  projects: [
    // Uses the locally installed Google Chrome; switch to devices['Desktop Chrome']
    // without `channel` after `npx playwright install chromium` if preferred.
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:6162',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
