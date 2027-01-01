import { expect, test } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import { getStreakStart } from './getStreakStart';

const MONDAY = '2027-01-11';
const TUESDAY = '2027-01-12';
const WEDNESDAY = '2027-01-13';
const FRIDAY = '2027-01-15';
const SATURDAY = '2027-01-16';
const SUNDAY = '2027-01-17';

function train(day: string, ...exerciseIds: ExerciseId[]) {
  return buildWorkout(
    day,
    exerciseIds.map((exerciseId) => buildDoneStage(exerciseId)),
  );
}

test('lists the missing days of each group', () => {
  expect(getStreakStart([train(MONDAY, 'push', 'cat', 'run')], WEDNESDAY)).toEqual({
    state: 'thisWeek',
    missing: [
      { group: 'strength', days: 1 },
      { group: 'mobility', days: 2 },
    ],
  });
});

test('waits for the next week when the missing days do not fit', () => {
  const workouts = [train(MONDAY, 'push', 'cat', 'run'), train(TUESDAY, 'push')];

  expect(getStreakStart(workouts, SATURDAY).state).toBe('thisWeek');
  expect(getStreakStart(workouts, SUNDAY)).toEqual({ state: 'nextWeek' });
});

test('counts today only for groups that were not done today', () => {
  expect(getStreakStart([], FRIDAY).state).toBe('thisWeek');
  expect(getStreakStart([train(FRIDAY, 'push')], FRIDAY).state).toBe('thisWeek');

  const workouts = [train(MONDAY, 'push', 'run'), train(TUESDAY, 'push'), train(SATURDAY, 'cat')];
  expect(getStreakStart(workouts, SATURDAY)).toEqual({ state: 'nextWeek' });
});
