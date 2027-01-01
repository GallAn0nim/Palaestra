import { expect, type Page, test } from '@playwright/test';
import { importWorkouts } from './importWorkouts';
import { readWorkouts } from './readWorkouts';
import { showWeeklyTargets } from './showWeeklyTargets';

test.use({ locale: 'en-GB', timezoneId: 'Europe/Warsaw' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
  await showWeeklyTargets(page);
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
    await page.getByRole('button', { name: 'Undo' }).press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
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

test('leaves the focus on the newer undo message when the older one disappears', async ({ page }) => {
  await importWorkouts(page, [
    { date: '2027-01-12', stages: [{ exerciseId: 'push', number: 1, result: 'done' }] },
    { date: '2027-01-12', stages: [{ exerciseId: 'cat', number: 1, result: 'done' }] },
  ]);
  const undoButtons = page.getByRole('button', { name: 'Undo' });
  await page.getByRole('button', { name: /^January 12, 2027/ }).click();
  await page
    .getByRole('button', { name: /^Delete/ })
    .first()
    .click();
  // A message takes the focus together with starting its timer, so before that the clock must not move.
  await expect(undoButtons).toBeFocused();
  await page.clock.fastForward(10_000);
  await page.getByRole('button', { name: /^Delete/ }).click();
  await expect(undoButtons).toHaveCount(2);
  await expect(undoButtons.last()).toBeFocused();
  await page.clock.fastForward(6_000);

  await expect(undoButtons).toHaveCount(1);
  await expect(undoButtons).toBeFocused();
});

test.describe('adding by hand', () => {
  test('adds a run from yesterday to an empty history', async ({ page }) => {
    await page.goto('#/statistics');
    await page.getByRole('button', { name: 'Add workout' }).click();
    const form = page.getByRole('dialog', { name: 'Add a workout by hand' });
    await form.getByLabel('Day').fill('2027-01-14');
    await form.getByLabel('Total time').fill('30');
    await form.getByRole('checkbox', { name: 'Easy Run or Run-Walk' }).check();
    await form.getByRole('button', { name: 'Add workout' }).click();

    await expect(form).toBeHidden();
    await expect(page.getByRole('button', { name: 'January 14, 2027, Cardio, 1 workout' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Totals: January 2027' })).toContainText('30 min');
    await expect(page.getByRole('article', { name: 'Workout', exact: true })).toContainText('added by hand');
    await expect(getWeek(page)).toContainText('1 of 1 days');
  });

  test('shows repetitions typed for a day in the details, totals and progress', async ({ page }) => {
    await importWorkouts(page, [
      { date: '2027-01-12', stages: [{ exerciseId: 'push', number: 1, result: 'done', reps: 10 }] },
    ]);
    await page.getByRole('button', { name: /^January 13, 2027/ }).click();
    await page.getByRole('button', { name: 'Add workout on this day' }).click();
    const form = page.getByRole('dialog', { name: 'Add a workout by hand' });
    await expect(form.getByLabel('Day')).toHaveValue('2027-01-13');
    await form.getByLabel('Total time').fill('20');
    await form.getByRole('checkbox', { name: 'Push-ups' }).check();

    for (const [index, count] of ['12', '10', '9'].entries()) {
      await form.getByLabel(`Set ${index + 1}`).fill(count);
    }

    await page.keyboard.press('Enter');
    await expect(page.getByRole('article')).toContainText('12 / 10 / 9');
    await expect(page.getByRole('region', { name: 'Exercises since the beginning' })).toContainText('best set: 12');
    await expect(page.getByRole('region', { name: 'Progress' })).toContainText('12 repetitions');
  });

  test('opens the month of the added workout, and Back returns to the earlier one', async ({ page }) => {
    await importWorkouts(page, [
      { date: '2027-01-12', stages: [{ exerciseId: 'push', number: 1, result: 'done', reps: 10 }] },
    ]);
    await page.getByRole('button', { name: 'Add workout' }).click();
    await page.getByLabel('Day', { exact: true }).fill('2026-11-10');
    await page.getByLabel('Total time').fill('30');
    await page.getByRole('checkbox', { name: 'Cat-Cow' }).check();
    await page.getByRole('dialog').getByRole('button', { name: 'Add workout' }).click();
    await expect(page.getByRole('grid', { name: 'November 2026' })).toBeVisible();

    await page.goBack();
    await expect(page.getByRole('grid', { name: 'January 2027' })).toBeVisible();
  });

  test('is not closed by a click outside, so nothing typed is lost', async ({ page }) => {
    await page.goto('#/statistics');
    await page.getByRole('button', { name: 'Add workout' }).click();
    await page.getByLabel('Total time').fill('30');
    await page.mouse.click(5, 5);
    await expect(page.getByLabel('Total time')).toHaveValue('30');

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});
