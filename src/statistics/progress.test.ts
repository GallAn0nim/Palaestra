import { expect, test } from 'vitest';
import { buildDoneStage, buildPushUps, buildWorkout } from '@/history/fixtures/buildWorkout';
import { EXERCISES_WITH_PROGRESS, getProgress } from './progress';

const [pushUps] = EXERCISES_WITH_PROGRESS;
const hollowHold = EXERCISES_WITH_PROGRESS.find(({ id }) => id === 'hollow');

if (pushUps === undefined || hollowHold === undefined) {
  throw new Error('The catalogue must contain Push-ups and Hollow Hold.');
}

test('follows the exercises counted in repetitions and the holds', () => {
  expect(EXERCISES_WITH_PROGRESS.map(({ id }) => id)).toEqual(['push', 'row', 'squat', 'hollow', 'hang']);
});

test('gives the best set of each workout from the oldest', () => {
  const workouts = [
    buildPushUps('2027-01-16', [14, 9]),
    buildPushUps('2027-01-12', [8, 10]),
    buildPushUps('2027-01-14', [12, undefined]),
  ];

  expect(getProgress(workouts, pushUps)).toMatchObject([
    { date: '2027-01-12', value: 10 },
    { date: '2027-01-14', value: 12 },
    { date: '2027-01-16', value: 14 },
  ]);
});

test('leaves out workouts without a recorded value', () => {
  const workouts = [
    buildPushUps('2027-01-12', [undefined]),
    buildWorkout('2027-01-13', [buildDoneStage('dog', { seconds: 50 })]),
    buildPushUps('2027-01-14', [12]),
  ];

  expect(getProgress(workouts, pushUps)).toHaveLength(1);
});

test('gives the longest hold and ignores a skipped one', () => {
  const workout = buildWorkout('2027-01-12', [
    buildDoneStage('hollow', { number: 1, seconds: 30 }),
    buildDoneStage('hollow', { number: 2, seconds: 42 }),
    { exerciseId: 'hollow', number: 3, result: 'skipped', seconds: 90 },
  ]);

  expect(getProgress([workout], hollowHold)).toMatchObject([{ value: 42 }]);
});

test('orders two workouts of one day by their start', () => {
  const evening = buildPushUps('2027-01-12', [12]);
  const morning = { ...buildPushUps('2027-01-12', [10]), startedAt: '2027-01-12T06:00:00.000Z' };

  expect(getProgress([evening, morning], pushUps).map(({ value }) => value)).toEqual([10, 12]);
});
