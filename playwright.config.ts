import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  timeout: 65000,
  expect: { timeout: 12000 },
  use: {
    baseURL: 'http://localhost:5188/ccm/menti/',
    viewport: { width: 1250, height: 840 },
    screenshot: 'only-on-failure',
  },
  webServer: {
    env: { VITE_BASE_URL: '', VITE_KEY: 'menti' },
    command: 'npm run dev -- --port 5188 --strictPort',
    url: 'http://localhost:5188/ccm/menti/',
    reuseExistingServer: false,
  },
})
