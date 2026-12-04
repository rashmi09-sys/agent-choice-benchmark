import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:6161',
    // Uses the locally installed Google Chrome; run `npx playwright install chromium`
    // and drop `channel` to use Playwright's bundled browser instead.
    channel: 'chrome',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:6161',
    reuseExistingServer: !process.env.CI,
  },
});
