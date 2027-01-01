import { expect, test } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { compareResults } from './compareResults';

const TODAY = '2027-01-15';
const LAST_TIME = '2027-01-12';
const EARLIER = '2027-01-08';

function buildHolds(date: string, seconds: readonly number[]): Workout {
  return buildWorkout(
    date,
    seconds.map((value, index) => buildDoneStage('hollow', { number: index + 1, seconds: value })),
  );
}

function compare(exerciseId: ExerciseId, workout: Workout, history: readonly Workout[]) {
  return compareResults(workout, history).find(({ exercise }) => exercise.id === exerciseId);
}

test('adds up the difference over all sets', () => {
  const comparison = compare('push', buildPushUps(TODAY, [13, 10, 10]), [buildPushUps(LAST_TIME, [12, 10, 9])]);

  expect(comparison?.difference).toBe(2);
});

test('compares only the sets recorded in both workouts', () => {
  const history = [buildPushUps(LAST_TIME, [12, 10, 9])];

  expect(compare('push', buildPushUps(TODAY, [13, 11, undefined]), history)?.difference).toBe(2);
  expect(compare('push', buildPushUps(TODAY, [13, 11, 9, 20]), history)?.difference).toBe(2);
});

test('compares the time of holds', () => {
  expect(compare('hollow', buildHolds(TODAY, [30, 30, 25]), [buildHolds(LAST_TIME, [30, 30, 30])])).toMatchObject({
    difference: -5,
    record: undefined,
  });
});

test('tells an equal result from a missing comparison', () => {
  expect(compare('push', buildPushUps(TODAY, [11, 11]), [buildPushUps(LAST_TIME, [12, 10])])?.difference).toBe(0);
  expect(compare('push', buildPushUps(TODAY, [11, 11]), [])).toBeUndefined();
});

test('uses the latest workout that has one of the same sets', () => {
  const history = [
    buildPushUps(EARLIER, [8, 8]),
    buildPushUps(LAST_TIME, [10]),
    buildPushUps('2027-01-13', [undefined, undefined]),
  ];

  expect(compare('push', buildPushUps(TODAY, [12, 12]), history)?.difference).toBe(2);
  expect(compare('push', buildPushUps(TODAY, [undefined, 12]), history)?.difference).toBe(4);
});

test('ignores workouts that started later, for example after an interrupted session', () => {
  const history = [buildPushUps(LAST_TIME, [10]), buildPushUps('2027-01-16', [30])];

  expect(compare('push', buildPushUps(TODAY, [12]), history)).toMatchObject({ difference: 2, record: 12 });
});

test('ignores the time of skipped holds', () => {
  const skipped = buildWorkout(LAST_TIME, [buildDoneStage('hollow', { result: 'skipped', seconds: 2 })]);

  expect(compare('hollow', buildHolds(TODAY, [30]), [skipped])).toBeUndefined();
});

test('marks the best set as a record when it is better than every earlier one', () => {
  const history = [buildPushUps(EARLIER, [18, 12]), buildPushUps(LAST_TIME, [15, 14])];

  expect(compare('push', buildPushUps(TODAY, [14, 20]), history)?.record).toBe(20);
  expect(compare('push', buildPushUps(TODAY, [18, 17]), history)?.record).toBeUndefined();
});

test('marks a record also when there is no set to compare', () => {
  expect(compare('push', buildPushUps(TODAY, [undefined, 20]), [buildPushUps(LAST_TIME, [18])])).toMatchObject({
    difference: undefined,
    record: 20,
  });
});

test('does not compare cardio and stretching', () => {
  const run = (date: string, seconds: number) =>
    buildWorkout(date, [buildDoneStage('run', { seconds }), buildDoneStage('dog', { seconds })]);

  expect(compareResults(run(TODAY, 1500), [run(LAST_TIME, 1200)])).toEqual([]);
});
