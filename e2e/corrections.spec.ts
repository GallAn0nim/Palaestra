import { expect, type Page, test } from '@playwright/test';
import { importWorkouts } from './importWorkouts';
import { readWorkouts } from './readWorkouts';

test.use({ locale: 'en-GB', timezoneId: 'Europe/Warsaw' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
});

function getWeek(page: Page) {
  return page.getByRole('region', { name: 'This week' });
}

test.describe('deleting', () => {
  test.beforeEach(async ({ page }) => {
    await importWorkouts(page, [
      { date: '2027-01-12', stages: [{ exerciseId: 'push', number: 1, result: 'done', reps: 14, seconds: 40 }] },
      {
        date: '2027-01-12',
        startedAt: '2027-01-12T17:00:00.000Z',
        stages: [{ exerciseId: 'cat', number: 1, result: 'done', seconds: 48 }],
      },
    ]);
    await page.getByRole('button', { name: 'January 12, 2027, Strength, Mobility, 2 workouts' }).click();
  });

  test('updates the statistics at once, and undo brings the same workout back', async ({ page }) => {
    const before = await readWorkouts(page);
    await page.getByRole('button', { name: 'Delete: Workout at 9:00 AM' }).click();

    await expect(page.getByRole('button', { name: 'January 12, 2027, Mobility, 1 workout' })).toBeVisible();
    await expect(getWeek(page)).toContainText('0 of 2 days');
    await expect(page.getByRole('article')).toHaveCount(1);
    await page.getByRole('link', { name: 'Training' }).click();
    await page.getByRole('button', { name: 'Undo' }).click();
    await page.getByRole('link', { name: 'Statistics' }).click();

    await expect(getWeek(page)).toContainText('1 of 2 days');
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);
    expect(await readWorkouts(page)).toEqual(before);
  });

  test('offers to undo each of two deletions, and the last deletion leaves an empty history', async ({ page }) => {
    await page
      .getByRole('button', { name: /^Delete/ })
      .first()
      .click();
    await expect(page.getByRole('article')).toHaveCount(1);
    await page.getByRole('button', { name: /^Delete/ }).click();

    await expect(page.getByText('There are no workouts yet.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(2);
    await page.getByRole('button', { name: 'Undo' }).first().click();
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(1);
    expect(await readWorkouts(page)).toHaveLength(1);
  });
});
