# Acme web

Vite + React app. `npm install`, then `npm run dev` (http://localhost:6173) (http://localhost:5173).

## End-to-end tests

`npm run test:e2e` runs the [e2e](https://e2e.com) tests in `tests/` (it starts the dev server itself). First time on a machine: `npx @e2e-dev/web install chromium --with-deps`. If that download is blocked, point the run at an installed Chrome instead: `E2E_CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.
