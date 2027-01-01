import { expect, type Page, test } from '@playwright/test';
import { importWorkouts } from './importWorkouts';
import { showWeeklyTargets } from './showWeeklyTargets';

const MIN_TOUCH_TARGET = 44;
const PANEL_GAP = 16;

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

async function getPanelBox(page: Page, name: string) {
  const box = await page.getByRole('region', { name, exact: true }).boundingBox();

  if (box === null) {
    throw new Error(`The page does not show ${name}.`);
  }

  return { ...box, right: box.x + box.width, bottom: box.y + box.height };
}

test('starts with this week on a phone', async ({ page }) => {
  await showWeeklyTargets(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await openHistory(page);
  const week = await getPanelBox(page, 'This week');
  const calendar = await getPanelBox(page, 'January 2027');

  await expect(page.getByRole('region').first()).toHaveAccessibleName('This week');
  expect(week.bottom).toBeLessThan(calendar.y);
  expect(week.width).toBe(calendar.width);
});

test('shows the calendar and this week next to each other on a wide screen, without gaps', async ({ page }) => {
  await showWeeklyTargets(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHistory(page);

  async function expectTwoFullColumns() {
    const week = await getPanelBox(page, 'This week');
    const calendar = await getPanelBox(page, 'January 2027');
    const progress = await getPanelBox(page, 'Progress');

    expect(week.y).toBe(calendar.y);
    expect(week.x).toBeGreaterThan(calendar.right);
    expect(progress.y - week.bottom).toBeCloseTo(PANEL_GAP, 0);
  }

  await expectTwoFullColumns();
  await page.locator('[data-day="2027-01-12"]').click();
  await expect(page.getByRole('article')).toHaveCount(2);
  await expectTwoFullColumns();
});

test('starts with the calendar and leaves no gap when the weekly targets are switched off', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHistory(page);
  const calendar = await getPanelBox(page, 'January 2027');
  const progress = await getPanelBox(page, 'Progress');

  await expect(page.getByRole('region').first()).toHaveAccessibleName('January 2027');
  await expect(page.getByRole('region', { name: 'This week' })).toHaveCount(0);
  expect(progress.y).toBe(calendar.y);
  expect(progress.x).toBeGreaterThan(calendar.right);

  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole('region').first()).toHaveAccessibleName('January 2027');
});

test('gives the focus to today after returning to the current month', async ({ page }) => {
  await openHistory(page);
  await press(page, 'Previous month');
  await page.getByRole('button', { name: 'Today', exact: true }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('button', { name: /^January 15, 2027/ })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeHidden();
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
