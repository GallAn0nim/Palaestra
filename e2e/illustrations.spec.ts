import { expect, type Page, test } from '@playwright/test';

const PAGE_OPENED = new Date('2027-01-15T18:00:00');
const PHONE = { width: 375, height: 812 };
/** A small Android phone, without the room taken by the system bars and the address bar of Chrome. */
const SMALL_PHONE = { width: 360, height: 680 };
const EXERCISE_COUNT = 14;

test.use({ locale: 'en-GB' });

async function startSession(page: Page, exercises: string[]) {
  await page.goto('');
  await page.getByRole('button', { name: 'Clear' }).click();

  for (const exercise of exercises) {
    await page.getByRole('checkbox', { name: exercise, exact: true }).check();
  }

  await page
    .getByRole('button', { name: /^Start/ })
    .filter({ visible: true })
    .first()
    .click();
}

/** Every browser keeps the screen on, so no notice about it takes room. */
function keepScreenOn() {
  const lock = Object.assign(new EventTarget(), { release: () => Promise.resolve() });
  Object.defineProperty(navigator, 'wakeLock', { value: { request: () => Promise.resolve(lock) } });
}

function getTrunk(page: Page, picture: string) {
  return page.getByRole('img', { name: picture }).locator('[data-part="trunk"] > path').first();
}

test('every card has a picture and the page does not scroll sideways', async ({ page }) => {
  await page.goto('');

  await expect(page.getByRole('main').getByRole('img')).toHaveCount(EXERCISE_COUNT);
  await expect(page.getByRole('img', { name: 'Bar Hang: from the front' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test('the details of Squats move, name the muscles and stand still without animations', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Details: Squats' }).click();
  const dialog = page.getByRole('dialog', { name: 'Squats' });
  await expect(dialog.getByText('front of thighs, buttocks')).toBeVisible();
  const trunk = dialog.getByRole('img').first().locator('[data-part="trunk"] > path').first();
  const outline = await trunk.getAttribute('d');
  await expect(trunk).not.toHaveAttribute('d', outline ?? '');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await page.getByRole('button', { name: 'Details: Squats' }).click();
  await expect(dialog.getByRole('img')).toHaveCount(4);
});

test('a pause stops the figure at the current moment', async ({ page }) => {
  await page.clock.install({ time: PAGE_OPENED });
  await startSession(page, ['Push-ups']);
  await page.clock.runFor(12_000);
  await page.getByRole('button', { name: 'Pause' }).click();
  const trunk = getTrunk(page, 'Push-ups: from the side');
  const paused = (await trunk.getAttribute('d')) ?? '';

  await page.clock.runFor(1500);
  await expect(trunk).toHaveAttribute('d', paused);

  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(1000);
  await expect(trunk).not.toHaveAttribute('d', paused);
});

// The notice that the screen may turn off takes the most room, so it is made to appear in every browser.
for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the timer and the controls fit on a phone, reduced motion: ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.emulateMedia({ reducedMotion });
    await page.addInitScript(() => Object.defineProperty(navigator, 'wakeLock', { value: undefined }));

    for (const exercise of ['Push-ups', 'Door Frame Rows', 'Cat-Cow', 'Thread the Needle', 'Couch Stretch']) {
      await startSession(page, [exercise]);
      await page.getByRole('button', { name: 'Skip countdown' }).click();

      await expect(page.getByRole('heading', { level: 1, name: exercise })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Close notice' })).toBeVisible();
      await expect(page.getByRole('timer')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Pause' })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Skip stage' })).toBeInViewport({ ratio: 1 });

      await page.reload();
      await page.getByRole('button', { name: 'Discard', exact: true }).click();
    }
  });
}

for (const texts of [
  {
    locale: 'en-GB',
    clear: 'Clear',
    rows: 'Door Frame Rows',
    start: /^Start/,
    notice: 'Close notice',
    skipCountdown: 'Skip countdown',
    endSet: 'End set',
    pause: 'Pause',
    next: 'Next exercise',
  },
  {
    locale: 'pl-PL',
    clear: 'Wyczyść',
    rows: 'Wiosłowanie na framudze',
    start: /^Rozpocznij/,
    notice: 'Zamknij informację',
    skipCountdown: 'Pomiń odliczanie',
    endSet: 'Zakończ serię',
    pause: 'Pauza',
    next: 'Następne ćwiczenie',
  },
]) {
  test.describe(texts.locale, () => {
    test.use({ locale: texts.locale });

    test('the rest with a question about repetitions fits on a phone', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.addInitScript(() => Object.defineProperty(navigator, 'wakeLock', { value: undefined }));
      await page.goto('');
      await page.getByRole('button', { name: texts.clear }).click();
      await page.getByRole('checkbox', { name: texts.rows }).check();
      await page.getByRole('button', { name: texts.start }).filter({ visible: true }).first().click();
      await page.getByRole('button', { name: texts.skipCountdown }).click();
      await page.getByRole('button', { name: texts.endSet }).click();
      await expect(page.getByRole('button', { name: '15', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: texts.notice })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));

      await expect(page.getByRole('timer')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('combobox')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: texts.pause })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: texts.skipCountdown })).toBeInViewport({ ratio: 1 });
      await expect(page.getByText(texts.next)).toBeVisible();
    });

    test('the rest with a question about repetitions fits on a small phone', async ({ page }) => {
      await page.setViewportSize(SMALL_PHONE);
      await page.addInitScript(keepScreenOn);
      await page.goto('');
      await page.getByRole('button', { name: texts.clear }).click();
      await page.getByRole('checkbox', { name: texts.rows }).check();
      await page.getByRole('button', { name: texts.start }).filter({ visible: true }).first().click();
      await page.getByRole('button', { name: texts.skipCountdown }).click();
      await page.getByRole('button', { name: texts.endSet }).click();
      await expect(page.getByRole('button', { name: '15', exact: true })).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));

      await expect(page.getByRole('timer')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('combobox')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: texts.pause })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: texts.skipCountdown })).toBeInViewport({ ratio: 1 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}
