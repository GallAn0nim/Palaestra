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
