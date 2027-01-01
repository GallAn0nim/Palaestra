import type { ExerciseId } from '@/exercises/exercises';

/** Moves an exercise of the routine to another place, counted from 0. */
export function moveExercise(exerciseIds: readonly ExerciseId[], movedId: ExerciseId, place: number): ExerciseId[] {
  return exerciseIds.filter((id) => id !== movedId).toSpliced(place, 0, movedId);
}
