import { expect, type Page, test } from '@playwright/test';
import { readWorkouts } from './readWorkouts';

test.use({ locale: 'en-GB' });

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

async function trainPushUpsAndCouchStretch(page: Page) {
  await press(page, 'Clear');
  await page.getByRole('checkbox', { name: 'Push-ups' }).check();
  await page.getByRole('checkbox', { name: 'Couch Stretch' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await press(page, 'Skip countdown');
  await press(page, 'End set');
  await press(page, '12');
  await press(page, 'Skip countdown');
  await press(page, 'Skip stage');
  await press(page, 'End');
  await press(page, 'End workout');
  await expect(page.getByText('The workout is saved on this device.')).toBeVisible();
  await press(page, 'Back to the plan');
}

test('moves the history to an empty browser with other settings', async ({ page, browser, baseURL }, testInfo) => {
  await page.clock.install({ time: new Date('2027-01-15T18:00:00') });
  await page.goto('');
  await trainPushUpsAndCouchStretch(page);
  await press(page, 'Settings');
  const downloading = page.waitForEvent('download');
  await press(page, 'Save backup');
  const download = await downloading;
  expect(download.suggestedFilename()).toBe('palaestra-2027-01-15.json');
  const path = testInfo.outputPath('backup.json');
  await download.saveAs(path);

  const otherContext = await browser.newContext({ baseURL, locale: 'pl-PL', viewport: page.viewportSize() });
  const otherPage = await otherContext.newPage();
  await otherPage.goto('');
  await press(otherPage, 'Ustawienia');
  await expect(otherPage.getByRole('button', { name: 'Zapisz kopię' })).toBeDisabled();
  const choosing = otherPage.waitForEvent('filechooser');
  await press(otherPage, 'Importuj kopię');
  await (await choosing).setFiles(path);
  await expect(otherPage.getByText('Import zakończony. Dodane: 1. Były już wcześniej: 0.')).toBeVisible();
  await expect(otherPage.getByRole('dialog', { name: 'Ustawienia' })).toBeVisible();
  const overflow = await otherPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  const original = await readWorkouts(page);
  expect(original).toHaveLength(1);
  expect(await readWorkouts(otherPage)).toEqual(original);
  await otherContext.close();
});
