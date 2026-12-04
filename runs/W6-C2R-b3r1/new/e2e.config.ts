import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';

export default {
  tests: 'tests/**/*.e2e.ts',
  targets: [{
    engine: web(),
    app: {
      // vite.config.js pins the dev server to port 6181 (strictPort).
      url: 'http://localhost:6181',
      command: {
        executable: 'node',
        args: ['node_modules/vite/bin/vite.js'],
        log: '.e2e/logs/app.log',
      },
    },
  }],
} satisfies E2EConfig;
