import { expect, test } from '@playwright/test';

test.use({ locale: 'en-GB' });

test('sends no request to any other address during a session', async ({ page, baseURL }) => {
  const origins = new Set<string>();
  page.on('request', (request) => origins.add(new URL(request.url()).origin));
  page.on('websocket', (socket) => origins.add(new URL(socket.url()).origin));

  await page.clock.install();
  // Simulated time would draw thousands of frames; illustrations.spec.ts covers the animations.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('');
  await page.getByRole('button', { name: 'Details: Cat-Cow' }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByRole('checkbox', { name: 'Cat-Cow' }).check();
  await page.getByRole('button', { name: /^Start/ }).click();
  await page.clock.runFor('00:51');
  await expect(page.getByRole('heading', { name: 'Well done!' })).toBeVisible();
  await page.getByRole('button', { name: 'Back to the plan' }).click();

  expect([...origins]).toEqual([new URL(baseURL ?? '').origin]);
});
