import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:4174', channel: 'chrome' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: { command: 'npx vite build && npx vite preview --port 4174 --strictPort --host 127.0.0.1', url: 'http://127.0.0.1:4174', reuseExistingServer: false },
});
