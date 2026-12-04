import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { systemChromeEndpoint } from './tests/support/system-chrome.ts';

// Set CHROME_PATH to drive an installed Chrome over CDP instead of the
// Chromium that @e2e-dev/web downloads (useful where cdn.playwright.dev is blocked).
const chromePath = process.env.CHROME_PATH;

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [{
    engine: web(chromePath ? { connect: { cdpEndpoint: () => systemChromeEndpoint(chromePath) } } : {}),
    app: {
      // Port 0 picks a free port; the runner passes it to Vite as {port}.
      url: 'http://127.0.0.1:0',
      command: {
        executable: 'node',
        args: ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '{port}', '--strictPort'],
        log: '.e2e/logs/app.log',
      },
    },
  }],
} satisfies E2EConfig;
