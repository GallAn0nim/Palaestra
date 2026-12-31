import { expect, type Page, test } from '@playwright/test';

const PAGE_OPENED = new Date('2027-01-15T18:00:00');
const PHONE = { width: 375, height: 812 };
const EXERCISE_COUNT = 14;

test.use({ locale: 'en-GB' });

/** The screen as a phone shows it: browsers in tests cannot keep the screen on, so they add a notice about it. */
async function closeNotice(page: Page) {
  const notice = page.getByRole('button', { name: 'Close notice' });

  if (await notice.isVisible()) {
    await notice.click();
  }
}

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
  await closeNotice(page);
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
  await page.clock.runFor(5000);
  await page.getByRole('button', { name: 'Pause' }).click();
  const trunk = getTrunk(page, 'Push-ups: from the side');
  const paused = (await trunk.getAttribute('d')) ?? '';

  await page.clock.runFor(1500);
  await expect(trunk).toHaveAttribute('d', paused);

  await page.getByRole('button', { name: 'Resume' }).click();
  await page.clock.runFor(1000);
  await expect(trunk).not.toHaveAttribute('d', paused);
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the timer and the controls fit on a phone, reduced motion: ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.emulateMedia({ reducedMotion });

    for (const exercise of ['Push-ups', 'Door Frame Rows', 'Cat-Cow', 'Thread the Needle', 'Couch Stretch']) {
      await startSession(page, [exercise]);
      await page.getByRole('button', { name: 'Skip countdown' }).click();

      await expect(page.getByRole('heading', { level: 1, name: exercise })).toBeVisible();
      await expect(page.getByRole('timer')).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Pause' })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: 'Skip stage' })).toBeInViewport({ ratio: 1 });
    }
  });
}
