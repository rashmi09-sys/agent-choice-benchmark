# Acme web

Vite + React app. `npm install`, then `npm run dev` (http://localhost:6178) (http://localhost:5173).

## End-to-end tests

`npm run test:e2e` runs the [e2e](https://e2e.com) suite in `tests/` (it starts the dev server itself).
If the engine can't download Chromium, point it at an installed Chrome: `E2E_CHROME_PATH=/usr/bin/google-chrome npm run test:e2e`.
