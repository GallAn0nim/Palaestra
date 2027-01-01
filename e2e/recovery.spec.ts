import { expect, type Page, test } from '@playwright/test';
import { readWorkouts } from './readWorkouts';

const STARTED = new Date('2027-01-15T18:00:00');
const SAVED = 'The workout is saved on this device.';

test.use({ locale: 'en-GB' });

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: STARTED });
  // Simulated time would draw thousands of frames; illustrations.spec.ts covers the animations.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByRole('checkbox', { name: 'Push-ups' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await press(page, 'Skip countdown');
  await press(page, 'End set');
});

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

async function finishPushUps(page: Page) {
  await press(page, 'Resume');

  for (const name of ['Skip countdown', 'End set', 'Skip countdown', 'End set']) {
    await press(page, name);
  }

  await expect(page.getByText(SAVED)).toBeVisible();
}

test('resumes a rest an hour later, paused, and keeps the workout for the next day', async ({ page }) => {
  await page.clock.runFor('00:30');
  await page.reload();
  await page.clock.fastForward('01:00:00');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Unfinished workout' })).toBeFocused();
  await expect(page.getByText('Stages done: 1 of 3')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await press(page, 'Resume workout');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rest');
  await expect(page.getByRole('timer')).toHaveText('01:30');
  await finishPushUps(page);
  await press(page, 'Back to the plan');

  await page.clock.fastForward('24:00:00');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
  const workouts = await readWorkouts(page);
  expect(workouts).toMatchObject([{ status: 'complete', date: '2027-01-15' }]);
  expect(workouts[0]?.activeSeconds).toBeLessThan(5 * 60);
});

test('resumes a longer rest with the added time', async ({ page }) => {
  await press(page, '+30 s of break');
  await page.reload();
  await press(page, 'Resume workout');

  await expect(page.getByRole('timer')).toHaveText('02:00');
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
});

test('offers the session again until a choice is made, and saves what was done', async ({ page }) => {
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Unfinished workout' })).toBeVisible();
  await page.reload();
  await press(page, 'Save what was done');

  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
  expect(await readWorkouts(page)).toMatchObject([{ status: 'partial', date: '2027-01-15' }]);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
});

test('a discarded session leaves nothing behind', async ({ page }) => {
  await page.reload();
  await press(page, 'Discard');
  await press(page, 'Discard workout');

  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
});

test('a session finished in two tabs gives one workout', async ({ page, context }) => {
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await page.reload();

  for (const tab of [page, otherTab]) {
    await press(tab, 'Resume workout');
  }

  await finishPushUps(page);
  await finishPushUps(otherTab);
  expect(await readWorkouts(page)).toHaveLength(1);
});

test('starts normally when the kept progress is damaged', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('palaestra:session', '{"id":'));
  await page.reload();

  await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();
});
