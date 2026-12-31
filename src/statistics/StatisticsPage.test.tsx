import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildDoneStage, buildWorkout } from './fixtures/buildWorkout';
import { StatisticsPage } from './StatisticsPage';

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-01-15T12:00:00') });
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
  window.location.hash = '#/statistics';

  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openPage() {
  render(
    <LanguageProvider>
      <StatisticsPage />
    </LanguageProvider>,
  );
}

test('shows the current month and the details of the chosen day', async () => {
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push', { reps: 12 })]));
  openPage();
  await userEvent.click(await screen.findByRole('button', { name: /^January 12, 2027, Strength/ }));

  expect(screen.getByRole('region', { name: 'Tuesday, January 12, 2027' })).toBeVisible();
  expect(window.location.hash).toBe('#/statistics?month=2027-01&day=2027-01-12');
});

test('explains an empty history and offers training and an import', async () => {
  openPage();

  expect(await screen.findByText(/There are no workouts yet/)).toBeVisible();
  expect(screen.getByRole('link', { name: 'Go to training' })).toHaveAttribute('href', '#/');
  expect(screen.getByRole('button', { name: 'Import backup' })).toBeEnabled();
  expect(screen.queryByRole('grid')).not.toBeInTheDocument();
});

test('explains a refused file on the empty page', async () => {
  openPage();
  await userEvent.upload(await screen.findByLabelText('Backup file'), new File(['{}'], 'file.json'));

  expect(await screen.findByRole('alert')).toHaveTextContent('This is not a Palaestra backup');
});

test('does not show an unreadable history as an empty one, and reads it again on request', async () => {
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  const reading = vi.spyOn(IDBIndex.prototype, 'getAll').mockImplementation(() => {
    throw new DOMException('Denied', 'UnknownError');
  });
  openPage();

  expect(await screen.findByRole('alert')).toHaveTextContent('does not give access to the history');
  expect(screen.queryByText(/There are no workouts yet/)).not.toBeInTheDocument();

  reading.mockRestore();
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('grid', { name: 'January 2027' })).toBeVisible();
});
