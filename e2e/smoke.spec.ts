import { expect, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

test('opens under the address of GitHub Pages and shows the same view after a refresh', async ({ page }) => {
  const failedAddresses: string[] = [];
  page.on('response', (response) => {
    if (response.status() >= 400) {
      failedAddresses.push(response.url());
    }
  });

  await page.goto('');
  await page.goto('#/another-view');
  await page.reload();

  expect(new URL(page.url()).pathname).toBe('/Palaestra/');
  await expect(page).toHaveTitle('Palaestra');
  await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(16, 21, 19)');
  expect(failedAddresses).toEqual([]);
});

test('the logo leads to the start page with the keyboard', async ({ page }) => {
  await page.goto('#/statistics');
  await page.getByRole('link', { name: /^Palaestra/ }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});
