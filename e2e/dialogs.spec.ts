import { expect, type Locator, type Page, test } from '@playwright/test';

const PHONE = { width: 375, height: 812 };
const PHONE_SIDEWAYS = { width: 812, height: 375 };
const DESKTOP = { width: 1440, height: 900 };

test.use({ locale: 'en-GB' });

async function openSettings(page: Page) {
  await page.goto('');
  await page.getByRole('button', { name: 'Settings', exact: true }).click();

  return page.getByRole('dialog', { name: 'Settings' });
}

async function openWorkoutForm(page: Page) {
  await page.goto('#/statistics');
  await page.getByRole('button', { name: 'Add workout' }).click();

  return page.getByRole('dialog', { name: 'Add a workout by hand' });
}

async function expectInView(parts: Locator[]) {
  for (const part of parts) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
}

function getEdges(element: Locator) {
  return element.evaluate((node) => {
    const { top, bottom } = node.getBoundingClientRect();

    return { top, bottom };
  });
}

test('keeps the title and the buttons of the settings in view on a phone', async ({ page }) => {
  await page.setViewportSize(PHONE);
  const dialog = await openSettings(page);
  const fixedParts = [
    dialog.getByRole('heading', { name: 'Settings', exact: true }),
    dialog.getByRole('button', { name: 'Close settings' }),
    dialog.getByRole('button', { name: 'Done' }),
  ];
  const lastControl = dialog.getByRole('button', { name: 'Import backup' });

  await expectInView(fixedParts);
  await expect(lastControl).not.toBeInViewport();

  await lastControl.scrollIntoViewIfNeeded();
  await expectInView([lastControl, ...fixedParts]);
});

test('keeps the title and the saving button of a long form in view on a computer', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  const dialog = await openWorkoutForm(page);
  const lastExercise = dialog.getByRole('checkbox', { name: 'Walk or Treadmill' });

  await expect(lastExercise).not.toBeInViewport();
  await lastExercise.scrollIntoViewIfNeeded();
  await expectInView([
    lastExercise,
    dialog.getByRole('heading', { name: 'Add a workout by hand' }),
    dialog.getByRole('button', { name: 'Add workout' }),
  ]);
});

test('shows a failed save also when the form was saved from its top', async ({ page }) => {
  await page.setViewportSize(PHONE);
  const dialog = await openWorkoutForm(page);
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException('No space left', 'QuotaExceededError');
    };
  });
  await dialog.getByRole('textbox', { name: 'Total time (min)' }).fill('30');
  await dialog.getByRole('checkbox', { name: 'Push-ups' }).check();
  await dialog.getByRole('button', { name: 'Add workout' }).click();

  await expect(dialog.getByRole('alert')).toBeInViewport({ ratio: 1 });
});

test('makes a short dialog only as high as its content', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('');
  await page.getByRole('button', { name: /^Start/ }).click();
  await page.getByRole('button', { name: 'End', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

  const { height, unusedHeight, scrolledParts } = await dialog.evaluate((element) => {
    const parts = [...element.children];
    const partsHeight = parts.reduce((sum, part) => sum + part.getBoundingClientRect().height, 0);

    return {
      height: element.clientHeight,
      unusedHeight: element.clientHeight - partsHeight,
      scrolledParts: [element, ...parts].filter(({ scrollHeight, clientHeight }) => scrollHeight > clientHeight).length,
    };
  });
  expect(height).toBeLessThan(PHONE.height / 2);
  expect(Math.abs(unusedHeight)).toBeLessThanOrEqual(1);
  expect(scrolledParts).toBe(0);
});

test('shows every control that gets the focus with Tab between the title and the buttons', async ({
  page,
  browserName,
}) => {
  // Safari goes through checkboxes only with Option pressed, unless its settings say otherwise.
  const nextControlKey = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.setViewportSize(PHONE);
  const dialog = await openWorkoutForm(page);
  const lastExercise = dialog.getByRole('checkbox', { name: 'Walk or Treadmill' });
  await dialog.getByRole('textbox', { name: 'Total time (min)' }).focus();
  const header = await getEdges(dialog.locator('header'));
  const footer = await getEdges(dialog.locator('footer'));
  const exerciseCount = await dialog.getByRole('checkbox').count();

  for (let step = 0; step < exerciseCount; step++) {
    await page.keyboard.press(nextControlKey);
    const focused = await getEdges(dialog.locator(':focus'));
    expect(focused.top).toBeGreaterThanOrEqual(header.bottom);
    expect(focused.bottom).toBeLessThanOrEqual(footer.top);
  }

  await expect(lastExercise).toBeFocused();
});

test('scrolls content without any fields with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 500 });
  await page.goto('');
  await page.getByRole('button', { name: 'Details: Squats' }).click();
  const content = page.getByRole('dialog').getByRole('region', { name: 'Squats' });
  await page.keyboard.press('Tab');
  await expect(content).toBeFocused();

  // WebKit on a slow machine can miss a key pressed right after the focus moved.
  await expect(async () => {
    await page.keyboard.press('End');
    await expect(content.getByRole('listitem').last()).toBeInViewport({ ratio: 1, timeout: 1000 });
  }).toPass({ timeout: 10_000 });
});

test('scrolls the whole dialog on a phone turned sideways', async ({ page }) => {
  await page.setViewportSize(PHONE_SIDEWAYS);
  const dialog = await openSettings(page);
  const title = dialog.getByRole('heading', { name: 'Settings', exact: true });
  await expect(title).toBeInViewport();

  for (const control of await dialog.locator('input:visible, select:visible, button').all()) {
    await control.scrollIntoViewIfNeeded();
    await expect(control).toBeInViewport({ ratio: 1 });
  }

  await expect(title).not.toBeInViewport();
  await page.mouse.move(PHONE_SIDEWAYS.width / 2, PHONE_SIDEWAYS.height / 2);
  await page.mouse.wheel(0, -5000);
  await expect(title).toBeInViewport({ ratio: 1 });
});
