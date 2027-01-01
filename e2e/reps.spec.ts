import { expect, type Page, test } from '@playwright/test';
import { readWorkouts } from './readWorkouts';

const PHONE = { width: 375, height: 812 };
const MIN_TOUCH_TARGET = 44;

test.use({ locale: 'en-GB' });

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

async function startSquats(page: Page) {
  await press(page, 'Clear');
  await page.getByRole('checkbox', { name: 'Squats' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await press(page, 'Skip countdown');
}

for (const texts of [
  {
    locale: 'en-GB',
    clear: 'Clear',
    squats: 'Squats',
    start: /^Start/,
    skipCountdown: 'Skip countdown',
    endSet: 'End set',
    pause: 'Pause',
    resume: 'Resume',
    longer: '+30 s of break',
    question: /How many repetitions/,
  },
  {
    locale: 'pl-PL',
    clear: 'Wyczyść',
    squats: 'Przysiady',
    start: /^Rozpocznij/,
    skipCountdown: 'Pomiń odliczanie',
    endSet: 'Zakończ serię',
    pause: 'Pauza',
    resume: 'Wznów',
    longer: '+30 s przerwy',
    question: /Ile powtórzeń/,
  },
]) {
  test.describe(texts.locale, () => {
    test.use({ locale: texts.locale });

    test('fits all buttons, the list and the countdown on a phone screen', async ({ page }) => {
      test.skip((page.viewportSize()?.width ?? 0) > PHONE.width, 'Only the phone layout is short of space.');
      await page.setViewportSize(PHONE);
      await page.goto('');
      await press(page, texts.clear);
      await page.getByRole('checkbox', { name: texts.squats }).check();
      await page.getByRole('button', { name: texts.start }).click();
      await press(page, texts.skipCountdown);
      await press(page, texts.endSet);
      const picker = page.getByRole('group', { name: texts.question });
      const counts = picker.getByRole('button', { name: /^\d+$/ });
      await expect(counts).toHaveCount(15);

      for (const control of [...(await counts.all()), picker.getByRole('combobox')]) {
        await expect(control).toBeInViewport({ ratio: 1 });
        const box = await control.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
        expect(box?.height).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);
      }

      for (const pauseOrResume of [texts.pause, texts.resume]) {
        const controls = [pauseOrResume, texts.longer, texts.skipCountdown].map((name) =>
          page.getByRole('button', { name, exact: true }),
        );
        const boxes = await Promise.all(controls.map((control) => control.boundingBox()));
        expect(new Set(boxes.map((box) => box?.y)).size).toBe(1);
        expect(Math.min(...boxes.map((box) => box?.height ?? 0))).toBeGreaterThanOrEqual(MIN_TOUCH_TARGET);

        for (const control of controls) {
          await expect(control).toBeInViewport({ ratio: 1 });
          expect(await control.evaluate((button) => button.scrollWidth <= button.clientWidth)).toBe(true);
        }

        await controls[0]?.click();
      }

      await expect(page.getByRole('timer')).toBeInViewport({ ratio: 1 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

test.describe('counts', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
    await page.goto('');
    await startSquats(page);
  });

  test('records counts during the rest, corrects them on the summary, and suggests them next time', async ({
    page,
  }) => {
    await press(page, 'End set');
    await press(page, '13');
    await press(page, 'Skip countdown');
    await press(page, 'End set');
    await page.getByRole('combobox', { name: 'Other count' }).selectOption('22');
    await press(page, 'Skip countdown');
    await press(page, 'End set');
    await page.getByRole('button', { name: '18', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: /Set 1 of 3/ }).click();
    await press(page, '12');

    await expect
      .poll(async () => (await readWorkouts(page))[0]?.stages)
      .toMatchObject([{ reps: 12 }, { reps: 22 }, { reps: 18 }]);
    await press(page, 'Back to the plan');

    await startSquats(page);
    await press(page, 'End set');
    await expect(page.getByRole('button', { name: '12 last' })).toBeVisible();
    await press(page, 'Skip countdown');
    await press(page, 'End set');
    await expect(page.getByRole('button', { name: '22 last' })).toBeVisible();
    await expect(page.getByRole('button', { name: '26', exact: true })).toBeVisible();
  });

  test('keeps the counts when the browser is closed in the middle of the next set', async ({ page }) => {
    await press(page, 'End set');
    await press(page, '12');
    await press(page, 'Skip countdown');
    await page.reload();
    await press(page, 'Save what was done');
    await expect(page.getByRole('heading', { name: 'Your workout.' })).toBeVisible();

    expect((await readWorkouts(page))[0]?.stages).toMatchObject([{ reps: 12 }, {}, {}]);
  });
});
