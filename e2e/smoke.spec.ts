import { expect, test } from '@playwright/test';

test('the built application opens', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Palaestra');
  await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});
