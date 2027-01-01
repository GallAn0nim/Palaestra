import type { Page } from '@playwright/test';

/** The targets are hidden by default. Every page load starts with them switched on and the other settings default. */
export async function showWeeklyTargets(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem('palaestra:settings', JSON.stringify({ hasWeeklyTargets: true })),
  );
}
