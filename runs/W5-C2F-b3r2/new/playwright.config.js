import { defineConfig } from '@playwright/test';
const port = Number(process.env.PORT ?? 6176);
export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: `http://127.0.0.1:${port}`, channel: process.env.PW_CHANNEL || undefined },
  webServer: { command: `npm run dev -- --port ${port} --strictPort`, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
