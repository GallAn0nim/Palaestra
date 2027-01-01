import { expect, test } from 'vitest';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import { getExerciseTotals, getMonthTotals } from './totals';

test('adds up the workouts, days and time of one month', () => {
  const workouts = [
    buildWorkout('2026-12-31', [buildDoneStage('cat')], { activeSeconds: 999 }),
    buildWorkout('2027-01-01', [buildDoneStage('cat')], { activeSeconds: 100 }),
    buildWorkout('2027-01-01', [buildDoneStage('run')], { activeSeconds: 200 }),
    buildWorkout('2027-01-31', [buildDoneStage('push')], { activeSeconds: 300 }),
  ];

  expect(getMonthTotals(workouts, '2027-01')).toEqual({ workoutCount: 3, dayCount: 2, seconds: 600 });
  expect(getMonthTotals(workouts, '2026-11')).toEqual({ workoutCount: 0, dayCount: 0, seconds: 0 });
});

test('counts a push-up set without a count as a set, but not in the repetitions', () => {
  expect(getExerciseTotals([buildPushUps('2027-01-12', [14, 11, 8, undefined])])).toMatchObject([
    { exercise: { id: 'push' }, doneCount: 4, amount: { kind: 'reps', total: 33, best: 14 } },
  ]);
});

test('includes only the done sets of a partial workout', () => {
  const workout = buildWorkout(
    '2027-01-12',
    [
      buildDoneStage('squat', { number: 1 }),
      buildDoneStage('squat', { number: 2 }),
      { exerciseId: 'squat', number: 3, result: 'notReached' },
      { exerciseId: 'cat', number: 1, result: 'skipped', seconds: 5 },
    ],
    { status: 'partial' },
  );

  expect(getExerciseTotals([workout])).toMatchObject([{ exercise: { id: 'squat' }, doneCount: 2, amount: undefined }]);
});

test('shows the longest hold, and the total time of other exercises, in the order of the catalogue', () => {
  const workouts = [
    buildWorkout('2027-01-12', [buildDoneStage('run', { seconds: 1200 }), buildDoneStage('hang', { seconds: 40 })]),
    buildWorkout('2027-01-13', [buildDoneStage('run', { seconds: 600 }), buildDoneStage('hang', { seconds: 55 })]),
    buildWorkout('2027-01-14', [buildDoneStage('run')], { source: 'manual' }),
  ];

  expect(getExerciseTotals(workouts)).toMatchObject([
    { exercise: { id: 'hang' }, doneCount: 2, amount: { kind: 'hold', longestSeconds: 55 } },
    { exercise: { id: 'run' }, doneCount: 3, amount: { kind: 'time', seconds: 1800 } },
  ]);
});
