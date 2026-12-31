import { defineConfig } from '@playwright/test';

const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://localhost:${PREVIEW_PORT}/Palaestra/`;
const PHONE = { width: 375, height: 667 };
const DESKTOP = { width: 1280, height: 800 };

export default defineConfig({
  testDir: 'e2e',
  // Stored files would hide requests from the tests; offline.spec.ts and update.spec.ts allow service workers.
  use: { baseURL: PREVIEW_URL, serviceWorkers: 'block' },
  projects: [
    { name: 'chromium-phone', use: { browserName: 'chromium', viewport: PHONE } },
    { name: 'chromium-desktop', use: { browserName: 'chromium', viewport: DESKTOP } },
    { name: 'webkit-phone', use: { browserName: 'webkit', viewport: PHONE } },
    { name: 'webkit-desktop', use: { browserName: 'webkit', viewport: DESKTOP } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PREVIEW_PORT} --strictPort`,
    url: PREVIEW_URL,
  },
});
