import { expect, test } from 'vitest';
import type { ExerciseId } from '@/exercises/exercises';
import { moveExercise } from './moveExercise';

const exerciseIds: readonly ExerciseId[] = ['push', 'row', 'squat'];

test.each<{ id: ExerciseId; place: number; expected: ExerciseId[] }>([
  { id: 'squat', place: 1, expected: ['push', 'squat', 'row'] },
  { id: 'squat', place: 0, expected: ['squat', 'push', 'row'] },
  { id: 'push', place: 2, expected: ['row', 'squat', 'push'] },
  { id: 'row', place: 1, expected: ['push', 'row', 'squat'] },
])('moves $id to place $place', ({ id, place, expected }) => {
  expect(moveExercise(exerciseIds, id, place)).toEqual(expected);
});
