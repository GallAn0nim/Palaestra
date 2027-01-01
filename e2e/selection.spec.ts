import { expect, type Page, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

async function expectNoSidewaysScrolling(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
}

test('choosing exercises with a tap and with the keyboard is remembered', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByText('Cat-Cow').click();
  await page.getByRole('checkbox', { name: 'Push-ups' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('checkbox', { name: 'Push-ups' })).toBeChecked();
  await page.keyboard.press('Space');

  await page.reload();
  await expect(page.getByRole('checkbox', { name: 'Cat-Cow' })).toBeChecked();
  await expect(page.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await expect(page.getByRole('checkbox', { name: 'Sounds' })).toBeChecked();
});

test('the details keep the focus, close with Escape and give the focus back', async ({ page }) => {
  await page.goto('');
  const opener = page.getByRole('button', { name: 'Details: Squats' });
  await opener.focus();
  await page.keyboard.press('Enter');

  const details = page.getByRole('dialog', { name: 'Squats' });
  await expect(details).toBeVisible();
  await expect(details.locator(':focus')).toHaveCount(1);
  await expectNoSidewaysScrolling(page);

  await page.keyboard.press('Escape');
  await expect(details).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByRole('checkbox', { name: 'Squats' })).toBeChecked();
});

test('focus returns after closing with a button', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Settings' }).focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Done' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused();
});

test('a number typed just before Escape is used', async ({ page }) => {
  await page.goto('');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page
    .getByRole('dialog')
    .getByRole('textbox', { name: /Strength rest/ })
    .fill('60');
  await page.keyboard.press('Escape');

  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('60');
  await expect(page.getByText(/^About 15 min with/)).toBeVisible();
});

test('the language changes at once and stays with the selection after reopening', async ({ browser }) => {
  const context = await browser.newContext({ locale: 'pl-PL' });
  const page = await context.newPage();
  await page.goto('');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pl');
  await page.getByText('Cat-Cow').click();
  await page.getByRole('button', { name: 'Ustawienia' }).click();
  await page.getByText('English').click();
  await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('checkbox', { name: 'Cat-Cow' })).toBeChecked();
  await context.close();
});

test('the start page fits the screen', async ({ page }) => {
  await page.goto('');

  await expectNoSidewaysScrolling(page);
});

for (const texts of [
  { locale: 'en-GB', time: 'About 22 min + time of sets', start: 'Start' },
  { locale: 'pl-PL', time: 'Około 22 min + czas serii', start: 'Rozpocznij' },
]) {
  test.describe(texts.locale, () => {
    test.use({ locale: texts.locale });

    test('the start bar with the time of a strength session fits a phone', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('');

      await expect(page.getByText(texts.time, { exact: true })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('button', { name: texts.start, exact: true })).toBeInViewport({ ratio: 1 });
      await expectNoSidewaysScrolling(page);
    });
  });
}

for (const locale of ['en-GB', 'pl-PL']) {
  test.describe(locale, () => {
    test.use({ locale });

    test('a check mark shows a chosen group without moving the other buttons', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('');
      const strength = page.getByRole('button', { name: /^(Strength|Siła)$/ });
      const cardioInTheSameRow = page.getByRole('button', { name: 'Cardio', exact: true });
      await expect(strength.locator('svg')).toBeVisible();
      const before = await cardioInTheSameRow.boundingBox();

      await strength.click();
      await expect(strength.locator('svg')).toBeHidden();
      expect(await cardioInTheSameRow.boundingBox()).toEqual(before);

      await strength.click();
      await expect(strength.locator('svg')).toBeVisible();
    });
  });
}
