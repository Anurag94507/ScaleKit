import { defineConfig } from 'playwright/test';

/**
 * Tests run against the exported build, served locally.
 * Build first: npm run build:preview
 * Run: npm run test:e2e
 */
export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4175',
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  webServer: {
    command: 'node scripts/serve-static.mjs cloudflare-preview 4175',
    url: 'http://127.0.0.1:4175/',
    reuseExistingServer: true,
    timeout: 30_000
  }
});
