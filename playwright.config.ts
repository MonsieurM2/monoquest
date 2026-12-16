import { defineConfig, devices } from '@playwright/test';

// Même calcul de base que vite.config.ts : GitHub Pages sert sous /<dépôt>/.
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const explicitBase = process.env.SITE_BASE;
const base =
  explicitBase !== undefined
    ? explicitBase === ''
      ? '/'
      : explicitBase.endsWith('/')
        ? explicitBase
        : `${explicitBase}/`
    : repoName && !repoName.endsWith('.github.io')
      ? `/${repoName}/`
      : '/';
const port = Number(process.env.PLAYWRIGHT_PORT ?? 4174);
const channel = process.env.PLAYWRIGHT_CHANNEL;
const baseURL = `http://127.0.0.1:${port}${base}`;

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        ...(channel ? { channel } : {}),
      },
    },
  ],
  webServer: {
    command: `npm run preview -- --host 127.0.0.1 --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
