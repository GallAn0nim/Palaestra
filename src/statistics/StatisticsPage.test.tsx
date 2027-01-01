import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import versionOneBackup from '@/backup/fixtures/version-1.json';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import { deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildRoutine } from '@/routines/fixtures/buildRoutine';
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

function openPage({ hasWeeklyTargets = true } = {}) {
  render(
    <LanguageProvider>
      <StatisticsPage hasWeeklyTargets={hasWeeklyTargets} onDelete={({ id }) => deleteWorkout(id)} />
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

test.each([
  { name: 'only routines', workouts: [], message: /Workouts added: 0, .* Routines added: 1, / },
  { name: 'workouts too', workouts: versionOneBackup.workouts, message: /Workouts added: 2, .* Routines added: 1, / },
])('says what was added from a file with $name', async ({ workouts, message }) => {
  openPage();
  const content = JSON.stringify({ ...versionOneBackup, workouts, routines: [buildRoutine()] });
  await userEvent.upload(await screen.findByLabelText('Backup file'), new File([content], 'file.json'));

  expect(await screen.findByText(message)).toBeVisible();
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

function getFigure(region: string, label: string) {
  return within(screen.getByRole('region', { name: region })).getByText(label).nextElementSibling;
}

test('shows the week against its targets, with a mark for the reached ones', async () => {
  for (const day of ['11', '12', '13', '14', '15']) {
    await saveWorkout(buildWorkout(`2027-01-${day}`, [buildDoneStage('cat')]));
  }

  await saveWorkout(buildWorkout('2027-01-15', [buildDoneStage('walk')]));
  openPage();
  const week = within(await screen.findByRole('region', { name: 'This week' }));

  expect(week.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
    'Strength0 of 2 days',
    'MobilityTarget reached5 of 3 days',
    'Cardio0 of 1 days',
  ]);
  expect(week.getByText('Still missing to start one this week: Strength – 2 days, Cardio – 1 day.')).toBeVisible();
  expect(week.queryByText(/0 weeks/)).not.toBeInTheDocument();
  expect(week.queryByText('Longest')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'January 15, 2027, Mobility, Cardio, 2 workouts' })).toBeVisible();
});

async function saveWeekOnTarget(days: [string, string, string]) {
  const [first, second, third] = days;
  await saveWorkout(buildWorkout(first, [buildDoneStage('push'), buildDoneStage('cat'), buildDoneStage('run')]));
  await saveWorkout(buildWorkout(second, [buildDoneStage('push'), buildDoneStage('cat')]));
  await saveWorkout(buildWorkout(third, [buildDoneStage('cat')]));
}

test('shows the current and the longest row of weeks', async () => {
  await saveWeekOnTarget(['2027-01-04', '2027-01-05', '2027-01-06']);
  openPage();
  await screen.findByRole('region', { name: 'This week' });

  expect(getFigure('This week', 'Now')).toHaveTextContent('1 week');
  expect(getFigure('This week', 'Longest')).toHaveTextContent('1 week');
  expect(screen.queryByText(/to start one/)).not.toBeInTheDocument();
});

test('names Monday when a row cannot start this week any more, and keeps the longest row', async () => {
  vi.setSystemTime(new Date('2027-01-17T12:00:00'));
  await saveWeekOnTarget(['2026-12-28', '2026-12-29', '2026-12-30']);
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('cat')]));
  openPage();
  const week = within(await screen.findByRole('region', { name: 'This week' }));

  expect(week.getByText('The next chance to start one is on Monday.')).toBeVisible();
  expect(week.queryByText('Now')).not.toBeInTheDocument();
  expect(getFigure('This week', 'Longest')).toHaveTextContent('1 week');
});

test('puts this week before the calendar', async () => {
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openPage();
  const week = await screen.findByRole('region', { name: 'This week' });

  expect(week.compareDocumentPosition(screen.getByRole('grid'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test('shows everything but the week when the weekly targets are switched off', async () => {
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push', { reps: 12 })]));
  openPage({ hasWeeklyTargets: false });

  expect(await screen.findByRole('grid', { name: 'January 2027' })).toBeVisible();
  expect(screen.getByRole('region', { name: 'Totals: January 2027' })).toBeVisible();
  expect(screen.getByRole('region', { name: 'Progress' })).toBeVisible();
  expect(screen.queryByRole('region', { name: 'This week' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Weeks in a row/)).not.toBeInTheDocument();
});

test('shows the totals of the month in the calendar', async () => {
  await saveWorkout(buildWorkout('2026-12-30', [buildDoneStage('cat')], { activeSeconds: 3600 }));
  await saveWorkout(buildWorkout('2026-12-30', [buildDoneStage('run')], { activeSeconds: 1830 }));
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')], { activeSeconds: 600 }));
  openPage();
  await screen.findByRole('region', { name: 'Totals: January 2027' });
  expect(getFigure('Totals: January 2027', 'Training time')).toHaveTextContent('10 min');

  await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
  await screen.findByRole('region', { name: 'Totals: December 2026' });
  expect(getFigure('Totals: December 2026', 'Workouts')).toHaveTextContent('2');
  expect(getFigure('Totals: December 2026', 'Training days')).toHaveTextContent('1');
  expect(getFigure('Totals: December 2026', 'Training time')).toHaveTextContent('1 h 30 min');
});

test('returns to the current month with the focus on today', async () => {
  window.location.hash = '#/statistics?month=2026-11';
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openPage();
  (await screen.findByRole('button', { name: 'Today' })).focus();
  await userEvent.keyboard('{Enter}');

  expect(await screen.findByRole('button', { name: /^January 15, 2027/ })).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'Today' })).not.toBeInTheDocument();
});

test('does not move the focus when the current month is reached with the arrow', async () => {
  window.location.hash = '#/statistics?month=2026-12';
  await saveWorkout(buildWorkout('2027-01-12', [buildDoneStage('push')]));
  openPage();
  await userEvent.click(await screen.findByRole('button', { name: 'Previous month' }));
  await screen.findByRole('grid', { name: 'November 2026' });
  await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
  await screen.findByRole('grid', { name: 'December 2026' });
  await userEvent.click(screen.getByRole('button', { name: 'Next month' }));

  expect(await screen.findByRole('button', { name: /^January 15, 2027/ })).not.toHaveFocus();
});

test('shows the totals of every exercise that was done', async () => {
  await saveWorkout(buildPushUps('2027-01-12', [14, 11, 8, undefined]));
  await saveWorkout(buildWorkout('2027-01-13', [buildDoneStage('hang', { seconds: 40 })]));
  await saveWorkout(buildWorkout('2027-01-13', [buildDoneStage('walk', { seconds: 1905 })]));
  await saveWorkout(buildWorkout('2027-01-14', [buildDoneStage('walk', { seconds: 2000 })]));
  openPage();
  const totals = within(await screen.findByRole('region', { name: 'Exercises since the beginning' }));

  expect(totals.getAllByRole('listitem').map(({ textContent }) => textContent)).toEqual([
    'Push-ups4 sets33 repetitions in totalbest set: 14',
    'Bar Hang1 setlongest 40 s',
    'Walk or Treadmill2×1 h 5 min in total',
  ]);
});
