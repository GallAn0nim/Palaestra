import { expect, type Page, test } from '@playwright/test';
import { importWorkouts } from './importWorkouts';

const MIN_TOUCH_TARGET = 44;

test.use({ locale: 'en-GB' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
});

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

async function openHistory(page: Page) {
  await importWorkouts(page, [
    { date: '2026-12-31', stages: [{ exerciseId: 'walk', number: 1, result: 'done', seconds: 1200 }] },
    {
      date: '2027-01-12',
      stages: [
        { exerciseId: 'push', number: 1, result: 'done', reps: 14 },
        { exerciseId: 'push', number: 2, result: 'done', reps: 11 },
        { exerciseId: 'cat', number: 1, result: 'done', seconds: 48 },
      ],
    },
    { date: '2027-01-12', stages: [{ exerciseId: 'run', number: 1, result: 'done', seconds: 1200 }] },
  ]);
}

test('shows a finished workout in the calendar, also after a refresh', async ({ page }) => {
  await page.goto('');
  await press(page, 'Clear');
  await page.getByRole('checkbox', { name: 'Push-ups' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await press(page, 'Skip countdown');
  await press(page, 'End set');
  await press(page, '12');
  await press(page, 'End');
  await press(page, 'End workout');
  await press(page, 'Back to the plan');
  await page.getByRole('link', { name: 'Statistics' }).click();
  await page.getByRole('button', { name: 'January 15, 2027, Strength, 1 workout' }).click();
  await expect(page.getByRole('article')).toContainText('Push-ups');

  await page.reload();
  await expect(page.getByRole('region', { name: 'Friday, January 15, 2027' })).toContainText('partial');
});

test('keeps the month and the day in the address, and Back moves between months', async ({ page }) => {
  await openHistory(page);
  await press(page, 'Previous month');
  await page.getByRole('button', { name: /^December 30, 2026/ }).click();
  await page.getByRole('button', { name: /^December 31, 2026/ }).click();
  await expect(page).toHaveURL(/#\/statistics\?month=2026-12&day=2026-12-31$/);

  await page.reload();
  await expect(page.getByRole('region', { name: 'Thursday, December 31, 2026' })).toContainText('Walk or Treadmill');
  await page.goBack();
  await expect(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();

  await page.goto('#/statistics?month=2027-13');
  await expect(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();
});

test('works with the keyboard', async ({ page }) => {
  await openHistory(page);
  await page.getByRole('button', { name: /^January 11, 2027/ }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  await expect(page.getByRole('region', { name: 'Tuesday, January 12, 2027' }).getByRole('article')).toHaveCount(2);
});

for (const locale of ['en-GB', 'pl-PL']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('fits the screen, with days that are easy to touch', async ({ page }) => {
      await openHistory(page);
      await page.locator('[data-day="2027-01-12"]').click();

      for (const day of await page.locator('[data-day]').all()) {
        const box = await day.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
        expect(box?.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
