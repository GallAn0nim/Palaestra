import { expect, type Page, test } from '@playwright/test';
import { importWorkouts } from './importWorkouts';

const MIN_TOUCH_TARGET = 44;

test.use({ locale: 'en-GB' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
});

async function importWeek(page: Page) {
  await importWorkouts(page, [
    {
      date: '2027-01-12',
      stages: [
        { exerciseId: 'push', number: 1, result: 'done', reps: 12 },
        { exerciseId: 'push', number: 2, result: 'done', reps: 10 },
        { exerciseId: 'push', number: 3, result: 'done', reps: 9 },
        { exerciseId: 'cat', number: 1, result: 'done', seconds: 48 },
      ],
    },
    { date: '2027-01-13', stages: [{ exerciseId: 'run', number: 1, result: 'done', seconds: 1500 }] },
  ]);
}

async function expectNoSidewaysScrolling(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test('shows the week on the start page and chooses the suggested exercises', async ({ page }) => {
  await importWeek(page);
  await page.getByRole('link', { name: 'Training' }).click();

  const week = page.getByRole('region', { name: 'This week' });
  await expect(week.getByRole('listitem')).toHaveText([/Strength.*1 of 2/, /Mobility.*1 of 3/, /Cardio.*1 of 1/]);
  await expectNoSidewaysScrolling(page);

  const suggestion = week.getByRole('button', { name: 'Suggestion for today: Mobility' });
  expect((await suggestion.boundingBox())?.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
  await suggestion.focus();
  await page.keyboard.press('Enter');

  await expect(suggestion).toHaveAttribute('aria-pressed', 'true');
  await expect(suggestion).toBeFocused();
  await expect(page.getByRole('button', { name: 'Mobility', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('checkbox', { name: 'Push-ups' })).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Cat-Cow' })).toBeChecked();
});
