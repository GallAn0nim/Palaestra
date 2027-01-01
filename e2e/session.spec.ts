import { expect, type Page, test } from '@playwright/test';

const PAGE_OPENED = new Date('2027-01-15T18:00:00');
const CLOCK_STOPPED = new Date('2027-01-15T19:00:00');

const LANGUAGES = [
  {
    locale: 'en-GB',
    clear: 'Clear',
    start: /^Start/,
    settings: 'Settings',
    completeSet: 'End set',
    rest: 'Rest',
    longer: '+30 s of break',
    skipStage: 'Skip stage',
    changeSides: 'Change sides',
    summary: 'Well done!',
    done: '4 of 5',
    close: 'Back to the plan',
    title: 'Your workout.',
    exercises: ['Push-ups', 'Couch Stretch'],
  },
  {
    locale: 'pl-PL',
    clear: 'Wyczyść',
    start: /^Rozpocznij/,
    settings: 'Ustawienia',
    completeSet: 'Zakończ serię',
    rest: 'Odpocznij',
    longer: '+30 s przerwy',
    skipStage: 'Pomiń etap',
    changeSides: 'Zmień stronę',
    summary: 'Dobra robota!',
    done: '4 z 5',
    close: 'Wróć do planu',
    title: 'Twój trening.',
    exercises: ['Pompki', 'Couch Stretch'],
  },
];

const POLISH_LETTERS = /[ąćęłńóśźż]/i;

/** From here on the time passes only with `page.clock.runFor`. */
async function openWithStoppedClock(page: Page) {
  await page.clock.install({ time: PAGE_OPENED });
  // Minutes of simulated time would draw thousands of frames; illustrations.spec.ts covers the animations.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.clock.pauseAt(CLOCK_STOPPED);
}

async function expectTitle(page: Page, title: string) {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
}

async function expectReadableScreen(page: Page, locale: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  if (locale !== 'pl-PL') {
    await expect(page.locator('body')).not.toContainText(POLISH_LETTERS);
  }
}

for (const texts of LANGUAGES) {
  test.describe(texts.locale, () => {
    test.use({ locale: texts.locale });

    test('a whole session from the selection to the summary', async ({ page }) => {
      const [pushUps = '', couchStretch = ''] = texts.exercises;
      await openWithStoppedClock(page);
      await expectReadableScreen(page, texts.locale);
      await page.getByRole('button', { name: texts.clear }).click();
      await page.getByRole('checkbox', { name: pushUps }).check();
      await page.getByRole('checkbox', { name: couchStretch }).check();
      await page.getByRole('button', { name: texts.start }).click();
      await expectReadableScreen(page, texts.locale);
      await expect(page.getByRole('button', { name: texts.settings })).toBeHidden();

      await page.clock.runFor('00:10');
      await expectTitle(page, pushUps);

      await page.clock.runFor('00:20');
      await page.getByRole('button', { name: texts.completeSet }).click();
      await expectTitle(page, texts.rest);
      await expectReadableScreen(page, texts.locale);

      await page.getByRole('button', { name: texts.longer }).click();
      await page.clock.runFor('01:30');
      await expectTitle(page, texts.rest);
      await page.clock.runFor('00:30');
      await page.getByRole('button', { name: texts.skipStage }).click();
      await page.clock.runFor('01:30');
      await page.getByRole('button', { name: texts.completeSet }).click();
      await page.clock.runFor('01:30');
      await expectTitle(page, couchStretch);

      await page.clock.runFor('00:50');
      await expectTitle(page, texts.changeSides);
      await page.clock.runFor('00:58');

      await expectTitle(page, texts.summary);
      await expect(page.getByText(texts.done)).toBeVisible();
      await expectReadableScreen(page, texts.locale);
      await page.getByRole('button', { name: texts.close }).click();
      await expectTitle(page, texts.title);
      await expect(page.getByRole('checkbox', { name: pushUps })).toBeChecked();
    });
  });
}

test.describe('a running session', () => {
  test.use({ locale: 'en-GB' });

  test.beforeEach(async ({ page }) => {
    await openWithStoppedClock(page);
    await page.goto('#/somewhere');
    await page.getByRole('button', { name: 'Clear' }).click();
    await page.getByRole('button', { name: 'Cardio' }).click();
    await page.getByRole('button', { name: /^Start/ }).click();
    await page.clock.runFor('00:10');
    await expect(page.getByRole('timer')).toHaveText('25:00');
  });

  test('stays on the screen after Back, with the correct time', async ({ page }) => {
    await page.goBack();
    await page.clock.runFor('01:00');

    await expectTitle(page, 'Easy Run or Run-Walk');
    await expect(page.getByRole('timer')).toHaveText('24:00');
  });

  test('is paused with Space, and Escape answers the end question with "continue"', async ({ page }) => {
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible();
    await page.keyboard.press('Space');

    await page.getByRole('button', { name: 'End', exact: true }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog', { name: 'End the workout?' })).toBeVisible();
    await page.clock.runFor('01:00');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByRole('button', { name: 'End', exact: true })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await expect(page.getByRole('timer')).toHaveText('25:00');

    await page.clock.runFor('00:10');
    await expect(page.getByRole('timer')).toHaveText('24:50');
  });
});
