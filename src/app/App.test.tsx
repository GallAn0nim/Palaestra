import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import { deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { App } from './App';

beforeEach(async () => {
  window.location.hash = '';
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openApp() {
  return render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  );
}

async function press(name: string) {
  await userEvent.click(await screen.findByRole('button', { name }));
}

test('keeps the selection after a session when the browser refuses to store it', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });
  openApp();
  await press('Clear');
  await userEvent.click(screen.getByRole('checkbox', { name: 'Cat-Cow' }));
  await press('Start workout');
  await press('End');
  await press('End workout');
  await press('Back to the plan');

  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
  expect(await screen.findByRole('checkbox', { name: 'Cat-Cow' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Push-ups' })).not.toBeChecked();
});

test('replaces a wrong number in the plan with the value restored in the settings', async () => {
  openApp();
  const plan = within(await screen.findByRole('region', { name: 'Session plan' }));
  await userEvent.clear(plan.getByRole('textbox', { name: /Strength rest/ }));
  await userEvent.type(plan.getByRole('textbox', { name: /Strength rest/ }), '5');
  await press('Settings');
  await press('Restore defaults');
  await press('Done');

  expect(screen.getByRole('textbox', { name: /Strength rest/ })).toHaveValue('90');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});

test('has no settings during a session, but the sound can be switched', async () => {
  openApp();
  await press('Start workout');
  expect(screen.queryByRole('button', { name: 'Settings' })).not.toBeInTheDocument();

  await press('Turn sounds off');
  expect(screen.getByRole('button', { name: 'Turn sounds on' })).toBeVisible();
});

test('offers a workout that could not be saved instead of the start page', async () => {
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });
  openApp();
  await press('Start workout');
  await press('Skip countdown');
  await press('End set');
  await press('End');
  await press('End workout');
  await screen.findByRole('alert');
  await press('Back to the plan');

  expect(screen.getByRole('heading', { level: 1, name: 'Unfinished workout' })).toBeVisible();
});

test('leads to the statistics and back to training', async () => {
  openApp();
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Your statistics' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Statistics' })).toHaveAttribute('aria-current', 'page');

  await userEvent.click(screen.getByRole('link', { name: 'Training' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});

test('leads to the routines and marks them as the current page', async () => {
  openApp();
  await userEvent.click(screen.getByRole('link', { name: 'Routines' }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Your routines' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Routines' })).toHaveAttribute('aria-current', 'page');
});

test('the logo leads to the start page and keeps the selection', async () => {
  openApp();
  await press('Mobility');
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  await screen.findByRole('heading', { level: 1, name: 'Your statistics' });
  await userEvent.click(screen.getByRole('link', { name: /^Palaestra/ }));

  expect(await screen.findByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
  expect(await screen.findByRole('button', { name: 'Mobility' })).toHaveAttribute('aria-pressed', 'true');
});

test('shows the weekly targets at once when they are switched on, with earlier workouts counted', async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00') });
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openApp();
  await press('Settings');
  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();

  await userEvent.click(screen.getByRole('checkbox', { name: 'Weekly targets' }));
  expect(screen.getByRole('region', { name: 'This week' })).toHaveTextContent('Strength1 of 2 days');

  await press('Done');
  await userEvent.click(screen.getByRole('link', { name: 'Statistics' }));
  expect(await screen.findByRole('region', { name: 'This week' })).toHaveTextContent('Strength1 of 2 days');
});

test('keeps a session on the screen when the address changes, and leads back to training after it', async () => {
  openApp();
  await press('Start workout');
  window.location.hash = '#/statistics';
  await press('Skip countdown');
  expect(screen.getByRole('button', { name: 'End set' })).toBeVisible();

  await press('End');
  await press('End workout');
  await press('Back to the plan');
  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});

test('offers an unfinished workout before the statistics, without a way around it', async () => {
  const { unmount } = openApp();
  await press('Start workout');
  unmount();
  window.location.hash = '#/statistics';
  openApp();

  expect(screen.getByRole('heading', { level: 1, name: 'Unfinished workout' })).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();

  await press('Discard');
  expect(screen.getByRole('heading', { level: 1, name: 'Your workout.' })).toBeVisible();
});
