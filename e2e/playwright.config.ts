import { defineConfig, devices } from '@playwright/test';

const web = process.env.WEB_URL;
const api = process.env.API_URL;
if (!web || !api) throw new Error('Start these tests with: pnpm e2e');

export default defineConfig({
  testDir: 'tests',
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'line',
  use: {
    baseURL: web,
    trace: 'retain-on-failure',
    // Use a browser that is already installed, where downloading one is not possible.
    launchOptions: { executablePath: process.env.E2E_BROWSER_PATH || undefined },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 360, height: 740 } } },
  ],
  webServer: [
    { command: 'node ../apps/api/dist/main.js', url: `${api}/health/live` },
    { command: 'node ../apps/worker/dist/main.js', wait: { stdout: /Worker started/ } },
    {
      command: `pnpm --filter @ayurfind/web start --port ${new URL(web).port}`,
      url: `${web}/en`,
      env: { NODE_ENV: 'production', API_URL: api },
    },
  ],
});
