import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { formatTime } from '@/i18n/formatting';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { DayDetails } from './DayDetails';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openDetails(workouts: Workout[], onDelete: (workout: Workout) => Promise<void> = () => Promise.resolve()) {
  render(
    <LanguageProvider>
      <DayDetails day="2027-01-12" workouts={workouts} onAdd={() => {}} onDelete={onDelete} />
    </LanguageProvider>,
  );
}

function getExercise(name: string) {
  const exercise = screen.getAllByRole('listitem').find(({ textContent }) => textContent.startsWith(name));

  if (exercise === undefined) {
    throw new Error(`The details do not show ${name}.`);
  }

  return within(exercise);
}

test('shows the sets and repetitions of a strength day', () => {
  openDetails([buildPushUps('2027-01-12', [14, 11, 8])]);

  expect(screen.getByRole('region', { name: 'Tuesday, January 12, 2027' })).toBeVisible();
  expect(getExercise('Push-ups').getByText('3 sets')).toBeVisible();
  expect(getExercise('Push-ups').getByText('14 / 11 / 8')).toBeVisible();
});

test('shows a set without a count as done without a number', () => {
  openDetails([buildPushUps('2027-01-12', [14, undefined, 8])]);

  expect(getExercise('Push-ups').getByText('3 sets')).toBeVisible();
  expect(getExercise('Push-ups').getByText('14 / – / 8')).toBeVisible();
});

test('shows the start, duration, status, holds, sides and what was skipped', () => {
  const startedAt = '2027-01-12T17:30:00.000Z';
  openDetails([
    buildWorkout(
      '2027-01-12',
      [
        buildDoneStage('hang', { number: 1, seconds: 40 }),
        buildDoneStage('hang', { number: 2, seconds: 65 }),
        { exerciseId: 'hang', number: 3, result: 'skipped', seconds: 2 },
        buildDoneStage('couch', { number: 1, side: 'left', seconds: 50 }),
        buildDoneStage('run', { seconds: 1500 }),
        { exerciseId: 'walk', number: 1, result: 'notReached' },
      ],
      { startedAt, status: 'partial', activeSeconds: 1364 },
    ),
  ]);

  const title = `Workout at ${formatTime(new Date(startedAt), 'en')}`;
  expect(screen.getByRole('article')).toHaveAccessibleName(title);
  expect(screen.getByText('22 min 44 s · partial')).toBeVisible();
  expect(getExercise('Bar Hang').getByText('40 s / 1 min 5 s')).toBeVisible();
  expect(getExercise('Bar Hang').getByText('skipped: 1 set')).toBeVisible();
  expect(getExercise('Couch Stretch').getByText('1 side')).toBeVisible();
  expect(getExercise('Easy Run or Run-Walk').getByText('25 min')).toBeVisible();
  expect(screen.queryByText('Walk or Treadmill')).not.toBeInTheDocument();
});

test('says that a workout was added by hand, without a start time', () => {
  const { startedAt: _startedAt, ...workout } = buildPushUps('2027-01-12', [12]);
  openDetails([{ ...workout, source: 'manual' }]);

  expect(screen.getByRole('article')).toHaveAccessibleName('Workout');
  expect(screen.getByText(/added by hand/)).toBeVisible();
});

test('says that there was no training', () => {
  openDetails([]);

  expect(screen.getByText('There is no workout on this day.')).toBeVisible();
});

test('deletes only the chosen workout of the day', async () => {
  const onDelete = vi.fn(() => Promise.resolve());
  const morning = buildPushUps('2027-01-12', [12]);
  const evening = { ...buildPushUps('2027-01-12', [10]), startedAt: '2027-01-12T17:30:00.000Z' };
  openDetails([morning, evening], onDelete);
  const eveningTime = formatTime(new Date(evening.startedAt), 'en');
  await userEvent.click(screen.getByRole('button', { name: `Delete: Workout at ${eveningTime}` }));

  expect(onDelete.mock.calls).toEqual([[evening]]);
});

test('keeps the workout and says so when deleting fails', async () => {
  openDetails([buildPushUps('2027-01-12', [12])], () => Promise.reject(new DOMException('Denied', 'UnknownError')));
  await userEvent.click(screen.getByRole('button', { name: /^Delete/ }));

  expect(await screen.findByRole('alert')).toHaveTextContent('did not delete the workout');
  expect(screen.getByRole('article')).toBeVisible();
  expect(screen.getByRole('button', { name: /^Delete/ })).toBeEnabled();
});
