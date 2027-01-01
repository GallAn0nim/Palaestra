import { expect, test } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import { suggestGroup } from './suggestGroup';

const MONDAY = '2027-01-11';
const TUESDAY = '2027-01-12';
const WEDNESDAY = '2027-01-13';
const THURSDAY = '2027-01-14';

function train(day: string, ...exerciseIds: ExerciseId[]) {
  return buildWorkout(
    day,
    exerciseIds.map((exerciseId) => buildDoneStage(exerciseId)),
  );
}

test('suggests the group with the most missing days', () => {
  expect(suggestGroup([train(MONDAY, 'push', 'cat', 'run')], THURSDAY)).toEqual({
    state: 'suggested',
    group: 'mobility',
  });
});

test('suggests strength before mobility when the same number of days is missing', () => {
  expect(suggestGroup([train(MONDAY, 'cat')], THURSDAY)).toEqual({ state: 'suggested', group: 'strength' });
});

test('suggests mobility before cardio when the same number of days is missing', () => {
  const workouts = [train(MONDAY, 'push', 'cat'), train(TUESDAY, 'push', 'cat')];

  expect(suggestGroup(workouts, THURSDAY)).toEqual({ state: 'suggested', group: 'mobility' });
});

test('leaves out a group that was done today', () => {
  expect(suggestGroup([train(THURSDAY, 'cat')], THURSDAY)).toEqual({ state: 'suggested', group: 'strength' });
});

test('suggests nothing more when every missing group was done today', () => {
  const workouts = [train(MONDAY, 'push', 'run'), train(TUESDAY, 'push'), train(THURSDAY, 'cat')];

  expect(suggestGroup(workouts, THURSDAY)).toEqual({ state: 'doneToday' });
});

test('suggests nothing when all targets are reached', () => {
  const workouts = [train(MONDAY, 'push', 'cat', 'run'), train(TUESDAY, 'push', 'cat'), train(WEDNESDAY, 'cat')];

  expect(suggestGroup(workouts, THURSDAY)).toEqual({ state: 'weekComplete' });
});

test('does not count workouts of the previous week', () => {
  expect(suggestGroup([train('2027-01-10', 'push', 'cat', 'run')], MONDAY)).toEqual({
    state: 'suggested',
    group: 'mobility',
  });
});
