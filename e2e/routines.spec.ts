import { expect, type Page, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

async function expectNoSidewaysScrolling(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

async function addMonday(page: Page) {
  await page.goto('#/routines');
  await page.getByRole('button', { name: 'Add the first routine' }).click();
  const form = page.getByRole('dialog', { name: 'New routine' });
  await form.getByRole('textbox', { name: 'Name' }).fill('Monday');
  await form.getByRole('checkbox', { name: 'Own durations' }).check();
  await form.getByRole('textbox', { name: /Strength rest/ }).fill('60');
  await form.getByRole('checkbox', { name: 'Squats' }).check();
  await form.getByRole('checkbox', { name: 'Push-ups' }).check();
  await form.getByRole('button', { name: 'Save routine' }).click();
  await expect(form).toBeHidden();
}

const EVERY_EXERCISE = [
  'push',
  'row',
  'squat',
  'hollow',
  'hang',
  'cat',
  'thread',
  'dog',
  'couch',
  'deep',
  'horse',
  'ninety',
  'run',
  'walk',
];

/** Opens the details of a routine called Monday that is already on the device. */
async function openDetails(page: Page, exerciseIds: string[]) {
  const routine = { id: '5b0c6f3e-2f0e-4f57-9d0c-1a2b3c4d5e6f', name: 'Monday', exerciseIds };
  await page.goto('');
  await page.evaluate((stored) => localStorage.setItem('palaestra:routines', stored), JSON.stringify([routine]));
  await page.goto(`#/routines?routine=${routine.id}`);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Monday' })).toBeVisible();
}

function getRows(page: Page) {
  return page.getByRole('main').getByRole('listitem');
}

test('adds a routine, keeps it after a refresh and deletes it with the focus on the page', async ({ page }) => {
  await addMonday(page);
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: 'Monday' })).toContainText('2 exercises');

  await page.getByRole('button', { name: 'Delete: Monday' }).press('Enter');
  await page.getByRole('button', { name: 'Delete routine' }).press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: 'Your routines' })).toBeFocused();
  await expect(page.getByText('A routine is a workout you repeat')).toBeVisible();
});

test('does not save a wrong number sent with Enter, and shows its range', async ({ page }) => {
  await addMonday(page);
  await page.getByRole('button', { name: 'Edit: Monday' }).click();
  const rest = page.getByRole('dialog').getByRole('textbox', { name: /Strength rest/ });
  await rest.fill('5');
  await rest.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Enter a whole number from 10 to 300 s.');

  await rest.fill('45');
  await rest.press('Enter');
  await expect(page.getByRole('dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Edit: Monday' }).click();
  await expect(rest).toHaveValue('45');
});

test('the form is not closed by a click outside, and Escape closes it without saving', async ({ page }) => {
  await addMonday(page);
  await page.getByRole('button', { name: 'Edit: Monday' }).press('Enter');
  await page.getByRole('textbox', { name: 'Name' }).fill('Tuesday');
  await page.mouse.click(5, 5);
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Tuesday');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Monday' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Edit: Monday' })).toBeFocused();
});

for (const texts of [
  { locale: 'en-GB', pages: ['Training', 'Routines', 'Statistics'], settings: 'Settings', add: /^Add/ },
  { locale: 'pl-PL', pages: ['Trening', 'Plany', 'Statystyki'], settings: 'Ustawienia', add: /^Dodaj/ },
]) {
  test.describe(texts.locale, () => {
    test.use({ locale: texts.locale });

    test('the header and the form fit a phone', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('#/routines');
      const header = page.getByRole('banner');

      for (const name of texts.pages) {
        await expect(header.getByRole('link', { name, exact: true })).toBeInViewport({ ratio: 1 });
      }

      await expect(header.getByRole('link', { name: /^Palaestra/ })).toBeInViewport({ ratio: 1 });
      await expect(header.getByRole('button', { name: texts.settings })).toBeInViewport({ ratio: 1 });
      await expectNoSidewaysScrolling(page);

      await page.getByRole('button', { name: texts.add }).click();
      const overflow = await page
        .getByRole('dialog')
        .evaluate((dialog) => [dialog, ...dialog.children].some((part) => part.scrollWidth > part.clientWidth));
      expect(overflow).toBe(false);
    });

    test('the details of a routine fit a phone', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await openDetails(page, EVERY_EXERCISE);
      await expectNoSidewaysScrolling(page);

      for (const button of await page.getByRole('main').getByRole('button').all()) {
        const box = await button.boundingBox();
        expect(box?.width).toBeGreaterThanOrEqual(44);
        expect(box?.height).toBeGreaterThanOrEqual(44);
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(375);
      }
    });
  });
}

test('trains with a routine whose exercises were changed for one session', async ({ page }) => {
  await addMonday(page);
  await page.getByRole('link', { name: 'Training', exact: true }).click();
  const monday = page.getByRole('button', { name: 'Monday', exact: true });
  await monday.focus();
  await page.keyboard.press('Enter');
  await expect(monday).toHaveAttribute('aria-pressed', 'true');

  const card = page.getByRole('checkbox', { name: 'Squats' });
  await card.focus();
  const before = await card.boundingBox();
  await page.keyboard.press('Space');
  await expect(page.getByText('Monday was changed for this session.')).toBeVisible();
  expect(await card.boundingBox()).toEqual(before);
  await expectNoSidewaysScrolling(page);

  await page.reload();
  await expect(monday).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /^Start/ }).click();
  await page.getByRole('button', { name: 'Skip countdown' }).click();
  await page.getByRole('button', { name: 'End set' }).click();
  await expect(page.getByText('Next stage: 2 of 3')).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/^(01:00|00:5\d)$/);
});

test('the switch of own durations stays in place when the missing name is explained', async ({ page }) => {
  await page.goto('#/routines');
  await page.getByRole('button', { name: 'Add the first routine' }).click();
  const ownDurations = page.getByRole('checkbox', { name: 'Own durations' });
  await page.getByRole('textbox', { name: 'Name' }).focus();
  const before = await ownDurations.boundingBox();
  await page.keyboard.press('Tab');

  await expect(page.getByText('Enter a name of up to 40 characters.')).toBeVisible();
  expect(await ownDurations.boundingBox()).toEqual(before);
});

test('the details survive a refresh, and Back leads to the list', async ({ page }) => {
  await addMonday(page);
  await page.getByRole('link', { name: 'Monday' }).click();
  await expect(getRows(page)).toHaveText([/Push-ups/, /Squats/]);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: 'Monday' })).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Your routines' })).toBeVisible();
});

test('moves an exercise with the keyboard, and trains in the new order', async ({ page }) => {
  await openDetails(page, ['push', 'row', 'squat']);
  await page.getByRole('button', { name: 'Move up: Squats' }).press('Enter');
  await expect(getRows(page)).toHaveText([/Push-ups/, /Squats/, /Door Frame Rows/]);
  await expect(page.getByRole('button', { name: 'Move up: Squats' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Move down: Squats' })).toBeFocused();

  await page.reload();
  await expect(getRows(page)).toHaveText([/Squats/, /Push-ups/, /Door Frame Rows/]);
  await page.getByRole('link', { name: 'Training', exact: true }).click();
  await page.getByRole('button', { name: 'Monday', exact: true }).click();
  await page.getByRole('button', { name: /^Start/ }).click();
  await expect(page.getByRole('region', { name: 'Remaining exercises' }).getByRole('listitem')).toHaveText([
    /Squats/,
    /Push-ups/,
    /Door Frame Rows/,
  ]);
});

/** Presses the handle, moves the pointer by the distance in steps and keeps it pressed. */
async function startDragging(page: Page, name: string, distance: number) {
  const handle = getRows(page).filter({ hasText: name }).locator('[aria-hidden="true"]').first();
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
  const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + distance, { steps: 8 });
}

async function getTop(page: Page, name: string) {
  return (await getRows(page).filter({ hasText: name }).boundingBox())?.y ?? 0;
}

test('drags an exercise to the first place, shows where it lands, and remembers the order', async ({ page }) => {
  await openDetails(page, ['push', 'row', 'squat']);
  const firstPlace = await getTop(page, 'Push-ups');
  const secondPlace = await getTop(page, 'Door Frame Rows');
  await getRows(page).filter({ hasText: 'Squats' }).scrollIntoViewIfNeeded();
  const scrolled = firstPlace - (await getTop(page, 'Push-ups'));
  await startDragging(page, 'Squats', -2 * (secondPlace - firstPlace));
  await expect.poll(async () => Math.round((await getTop(page, 'Push-ups')) + scrolled - secondPlace)).toBe(0);
  await expect(getRows(page)).toHaveText([/Push-ups/, /Door Frame Rows/, /Squats/]);

  await page.mouse.up();
  await expect(getRows(page)).toHaveText([/Squats/, /Push-ups/, /Door Frame Rows/]);
  await expect(page.getByText('Squats: place 1 of 3.')).toBeVisible();
  await page.reload();
  await expect(getRows(page)).toHaveText([/Squats/, /Push-ups/, /Door Frame Rows/]);
});

test('Escape and dropping in the same place leave the order', async ({ page }) => {
  await openDetails(page, ['push', 'row', 'squat']);
  await startDragging(page, 'Squats', -150);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(getRows(page)).toHaveText([/Push-ups/, /Door Frame Rows/, /Squats/]);

  await startDragging(page, 'Squats', -10);
  await page.mouse.up();
  await expect(getRows(page)).toHaveText([/Push-ups/, /Door Frame Rows/, /Squats/]);
  await expect(page.getByText(/place \d of 3/)).toHaveCount(0);
});

test('dragging with a mouse that leaves the handle selects no text', async ({ page }) => {
  await openDetails(page, ['push', 'row', 'squat']);
  await startDragging(page, 'Push-ups', 100);
  const handle = await getRows(page).first().boundingBox();
  await page.mouse.move((handle?.x ?? 0) + 180, (handle?.y ?? 0) + 100, { steps: 5 });

  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe('');
  await page.mouse.up();
});

test('a change in another tab ends the dragging', async ({ page, context }) => {
  await openDetails(page, ['push', 'row', 'squat']);
  const otherTab = await context.newPage();
  await otherTab.goto(page.url());
  await page.bringToFront();
  await startDragging(page, 'Squats', -150);
  await otherTab.getByRole('button', { name: 'Move down: Push-ups' }).click();
  await expect(getRows(page)).toHaveText([/Door Frame Rows/, /Push-ups/, /Squats/]);

  await page.mouse.up();
  await page.reload();
  await expect(getRows(page)).toHaveText([/Door Frame Rows/, /Push-ups/, /Squats/]);
});

test('dragging to the lower edge of a phone scrolls to the last place', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await openDetails(page, EVERY_EXERCISE);
  const handle = await getRows(page).first().locator('[aria-hidden="true"]').first().boundingBox();
  await startDragging(page, 'Push-ups', 800 - (handle?.y ?? 0) - (handle?.height ?? 0) / 2);
  const isAtTheEnd = () =>
    page.evaluate(() => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1);
  await expect.poll(isAtTheEnd).toBe(true);
  await page.mouse.up();

  await expect(getRows(page).last()).toContainText('Push-ups');
  await expect(getRows(page)).toHaveCount(EVERY_EXERCISE.length);
});

test.describe('with touch', () => {
  test.use({ hasTouch: true });

  test('a finger drags by the handle and scrolls anywhere else', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium can be given real touches.');
    await page.setViewportSize({ width: 375, height: 812 });
    await openDetails(page, EVERY_EXERCISE);
    const client = await page.context().newCDPSession(page);

    async function swipe(target: ReturnType<Page['locator']>, distance: number, end: 'touchEnd' | 'touchCancel') {
      const box = await target.boundingBox();
      const x = (box?.x ?? 0) + (box?.width ?? 0) / 2;
      const y = (box?.y ?? 0) + (box?.height ?? 0) / 2;
      await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });

      for (let step = 1; step <= 10; step++) {
        const touchPoints = [{ x, y: y + (distance * step) / 10 }];
        await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
      }

      await client.send('Input.dispatchTouchEvent', { type: end, touchPoints: [] });
    }

    const second = getRows(page).nth(1);
    const handle = second.locator('[aria-hidden="true"]').first();
    await swipe(handle, -100, 'touchCancel');
    await expect(getRows(page).first()).toContainText('Push-ups');

    await swipe(handle, -100, 'touchEnd');
    await expect(getRows(page).first()).toContainText('Door Frame Rows');
    expect(await page.evaluate(() => window.scrollY)).toBe(0);

    await swipe(second.getByText('Push-ups'), -200, 'touchEnd');
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(50);
    await expect(getRows(page).first()).toContainText('Door Frame Rows');
  });
});
