import { defineConfig } from '@playwright/test';
const port = Number(process.env.PORT ?? 6177);
export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    // Optional: use an already-installed Chrome when `npx playwright install` is unavailable.
    ...(process.env.PW_CHROME_PATH && { launchOptions: { executablePath: process.env.PW_CHROME_PATH } }),
  },
  webServer: { command: `npm run dev -- --port ${port} --strictPort`, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
