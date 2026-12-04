import { defineConfig } from '@playwright/test';
const port = Number(process.env.PORT ?? 6175);
export default defineConfig({
  testDir: './tests/e2e',
  // Set PW_CHANNEL=chrome to use an installed Google Chrome instead of Playwright's bundled Chromium.
  use: { baseURL: `http://127.0.0.1:${port}`, ...(process.env.PW_CHANNEL && { channel: process.env.PW_CHANNEL }) },
  webServer: { command: `npm run dev -- --port ${port} --strictPort`, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
