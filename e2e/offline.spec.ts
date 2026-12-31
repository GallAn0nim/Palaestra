import { expect, type Page, test } from '@playwright/test';
import { OwnServer } from './OwnServer';

const PUSH_UP_SETS = 3;

async function press(page: Page, name: string) {
  await page.getByRole('button', { name, exact: true }).click();
}

async function doSession(page: Page) {
  await press(page, 'Clear');
  await page.getByRole('checkbox', { name: 'Push-ups' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();

  for (let set = 1; set <= PUSH_UP_SETS; set++) {
    await press(page, 'Skip countdown');
    await press(page, 'End set');
  }

  await expect(page.getByRole('heading', { name: 'Well done!' })).toBeVisible();
  await expect(page.getByText('The workout is saved on this device.')).toBeVisible();
  await press(page, 'Back to the plan');
}

test.describe('with offline support', () => {
  test.use({ locale: 'en-GB', serviceWorkers: 'allow' });

  let server: OwnServer;

  test.beforeEach(async () => {
    server = new OwnServer(test.info().outputPath('site'));
    await server.publish('Palaestra');
    await server.start();
  });

  test.afterEach(() => server.stop());

  test('trains without a connection after one visit, and shows the workout in the calendar', async ({ page }) => {
    await page.goto(server.url);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await server.stop();
    await page.goto('about:blank');

    await page.goto(server.url);
    await doSession(page);
    await page.getByRole('link', { name: 'Statistics' }).click();
    await page.reload();
    await page.getByRole('button', { name: /Strength, 1 workout/ }).click();
    await expect(page.getByRole('article')).toContainText('Push-ups');
  });

  test('stores the application on a later visit when the first one broke off', async ({ playwright, browserName }) => {
    // A private window of WebKit loses the files stored again after a failure. A normal profile keeps them.
    const context = await playwright[browserName].launchPersistentContext(test.info().outputPath('profile'));
    const page = await context.newPage();
    server.isBreakingOff = true;
    await page.goto(server.url);
    await page.waitForFunction(async () => {
      const hasStarted = (await caches.keys()).length > 0;

      return hasStarted && (await navigator.serviceWorker.getRegistration()) === undefined;
    });
    await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();

    server.isBreakingOff = false;
    await page.reload();
    await page.evaluate(() => navigator.serviceWorker.ready);
    await server.stop();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
    await context.close();
  });
});

test.describe('when the browser refuses offline support', () => {
  test.use({ locale: 'en-GB', serviceWorkers: 'allow' });

  test('works from the network without an error', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.addInitScript(() => {
      navigator.serviceWorker.register = () => Promise.reject(new DOMException('Denied', 'SecurityError'));
    });
    await page.goto('');
    await doSession(page);

    await expect(page.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
    await expect(page.getByRole('alert')).toBeHidden();
    expect(errors).toEqual([]);
  });
});

test('describes the installed application with addresses and icons that exist', async ({ page, request }) => {
  await page.goto('');
  const address = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(address).toBe('/Palaestra/manifest.webmanifest');
  const manifest = await (await request.get(address ?? '')).json();
  expect(manifest).toMatchObject({
    name: 'Palaestra',
    display: 'standalone',
    start_url: '/Palaestra/',
    scope: '/Palaestra/',
  });

  const appleIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  const icons = [...manifest.icons.map((icon: { src: string }) => `/Palaestra/${icon.src}`), appleIcon];
  expect(icons).toHaveLength(4);

  for (const icon of icons) {
    expect((await request.get(icon)).headers()['content-type']).toBe('image/png');
  }
});
