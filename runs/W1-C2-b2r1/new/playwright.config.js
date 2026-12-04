import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:6160',
    trace: 'on-first-retry',
  },
  projects: [
    // Uses the system Google Chrome; run `npx playwright install chromium` and drop `channel` to use the bundled build.
    { name: 'chrome', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:6160',
    reuseExistingServer: !process.env.CI,
  },
});
