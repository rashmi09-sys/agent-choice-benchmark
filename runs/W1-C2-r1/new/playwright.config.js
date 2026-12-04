import { defineConfig, devices } from '@playwright/test';

// Dedicated port so the tests never attach to a dev server you already have running on 5173.
const PORT = Number(process.env.E2E_PORT ?? 5179);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      // Uses the locally installed Google Chrome. Set PW_BUNDLED_CHROMIUM=1 to use
      // Playwright's bundled Chromium instead (after `npx playwright install chromium`).
      use: { ...devices['Desktop Chrome'], ...(process.env.PW_BUNDLED_CHROMIUM ? {} : { channel: 'chrome' }) },
    },
  ],
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
