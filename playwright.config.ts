import { defineConfig } from '@playwright/test';

const PREVIEW_URL = 'http://localhost:4173';
const PHONE = { width: 375, height: 667 };
const DESKTOP = { width: 1280, height: 800 };

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: PREVIEW_URL },
  projects: [
    { name: 'chromium-phone', use: { browserName: 'chromium', viewport: PHONE } },
    { name: 'chromium-desktop', use: { browserName: 'chromium', viewport: DESKTOP } },
    { name: 'webkit-phone', use: { browserName: 'webkit', viewport: PHONE } },
    { name: 'webkit-desktop', use: { browserName: 'webkit', viewport: DESKTOP } },
  ],
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: PREVIEW_URL,
  },
});
