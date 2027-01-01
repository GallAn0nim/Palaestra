import { expect, test } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { orderExercises } from './orderExercises';

function order(ids: ExerciseId[], routineIds?: ExerciseId[]) {
  return orderExercises({ ids, routineIds }).map(({ id }) => id);
}

test('follows the catalogue without a routine', () => {
  expect(order(['run', 'squat', 'push'])).toEqual(['push', 'squat', 'run']);
});

test('follows the routine, whatever order the exercises were chosen in', () => {
  expect(order(['push', 'cat', 'squat'], ['squat', 'cat', 'push'])).toEqual(['squat', 'cat', 'push']);
});

test('puts added exercises after those of the routine, in the order of the catalogue', () => {
  expect(order(['walk', 'push', 'row', 'squat'], ['squat', 'row'])).toEqual(['squat', 'row', 'push', 'walk']);
});

test('leaves out exercises of the routine that are not chosen', () => {
  expect(order(['push', 'squat'], ['squat', 'row', 'push'])).toEqual(['squat', 'push']);
});
