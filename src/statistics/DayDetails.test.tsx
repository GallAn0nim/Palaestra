import { render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Workout } from '@/history/workout';
import { formatTime } from '@/i18n/formatting';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { DayDetails } from './DayDetails';
import { buildDoneStage, buildPushUps, buildWorkout } from './fixtures/buildWorkout';

beforeEach(() => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function openDetails(workouts: Workout[]) {
  render(
    <LanguageProvider>
      <DayDetails day="2027-01-12" workouts={workouts} />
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
        buildDoneStage('hang', { number: 2, seconds: 35 }),
        { exerciseId: 'hang', number: 3, result: 'skipped', seconds: 2 },
        buildDoneStage('couch', { number: 1, side: 'left', seconds: 50 }),
        buildDoneStage('run', { seconds: 1200 }),
        { exerciseId: 'walk', number: 1, result: 'notReached' },
      ],
      { startedAt, status: 'partial', activeSeconds: 1925 },
    ),
  ]);

  const title = `Workout at ${formatTime(new Date(startedAt), 'en')}`;
  expect(screen.getByRole('article')).toHaveAccessibleName(title);
  expect(screen.getByText('32:05 · partial')).toBeVisible();
  expect(getExercise('Bar Hang').getByText('40 s / 35 s')).toBeVisible();
  expect(getExercise('Bar Hang').getByText('skipped: 1 set')).toBeVisible();
  expect(getExercise('Couch Stretch').getByText('1 side')).toBeVisible();
  expect(getExercise('Easy Run or Run-Walk').getByText('20:00')).toBeVisible();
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
