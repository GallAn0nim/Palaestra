import { expect, type Page, test } from '@playwright/test';
import { OwnServer } from './OwnServer';

const OFFER = 'A new version of Palaestra is ready.';

test.use({ locale: 'en-GB', serviceWorkers: 'allow' });

let server: OwnServer;

test.beforeEach(async ({ page }) => {
  server = new OwnServer(test.info().outputPath('site'));
  await server.publish('Version 1');
  await server.start();
  await page.goto(server.url);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
});

test.afterEach(() => server.stop());

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

/** Publishes the second build and waits until the browser has stored it. */
async function publishNewVersion(page: Page) {
  await server.publish('Version 2');
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.ready).update();
  });
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).waiting !== null);
}

async function startSession(page: Page) {
  await press(page, 'Clear');
  await page.getByRole('checkbox', { name: 'Push-ups' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await press(page, 'Skip countdown');
}

async function endSession(page: Page) {
  await press(page, 'End set');
  await press(page, 'End');
  await press(page, 'End workout');
  await expect(page.getByText('The workout is saved on this device.')).toBeVisible();
}

test('offers a new version after the summary, and keeps all data after switching', async ({ page }) => {
  await page.getByRole('checkbox', { name: 'Sounds' }).uncheck();
  await startSession(page);
  await publishNewVersion(page);
  await expect(page.getByRole('button', { name: 'End set' })).toBeVisible();
  await expect(page.getByText(OFFER)).toBeHidden();

  await endSession(page);
  await expect(page.getByText(OFFER)).toBeHidden();
  await press(page, 'Back to the plan');
  await expect(page.getByText(OFFER)).toBeVisible();
  await expect(page).toHaveTitle('Version 1');

  await press(page, 'Load new version');
  await expect(page).toHaveTitle('Version 2');
  await expect(page.getByText(OFFER)).toBeHidden();
  await expect(page.getByRole('checkbox', { name: 'Push-ups' })).toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Cat-Cow' })).not.toBeChecked();
  await expect(page.getByRole('checkbox', { name: 'Sounds' })).not.toBeChecked();
  await page.getByRole('link', { name: 'Statistics' }).click();
  await expect(page.getByRole('button', { name: /Strength, 1 workout/ })).toBeVisible();
});

test('does not touch a session in another window when one window switches', async ({ page, context }) => {
  const training = await context.newPage();
  await training.goto(server.url);
  await startSession(training);
  await publishNewVersion(page);
  await press(page, 'Load new version');
  await expect(page).toHaveTitle('Version 2');

  await endSession(training);
  await expect(training).toHaveTitle('Version 1');
  await press(training, 'Back to the plan');
  await press(training, 'Load new version');
  await expect(training).toHaveTitle('Version 2');
});

test('uses the new version without asking once all windows were closed', async ({ page, context }) => {
  await publishNewVersion(page);
  await page.reload();
  await expect(page).toHaveTitle('Version 1');
  await page.close();

  await expect(async () => {
    const reopened = await context.newPage();
    await reopened.goto(server.url);
    const title = await reopened.title();
    await reopened.close();
    expect(title).toBe('Version 2');
  }).toPass();
});
