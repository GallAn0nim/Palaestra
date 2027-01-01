import { type Exercise, type ExerciseId, EXERCISES } from '@/exercises/exercises';

/** Puts the exercises of the routine first, in its order, and the others after them in the order of the catalogue. */
export function orderExercises(ids: readonly ExerciseId[], routineIds: readonly ExerciseId[] = []): Exercise[] {
  const others = EXERCISES.map(({ id }) => id).filter((id) => !routineIds.includes(id));

  return [...routineIds, ...others]
    .filter((id) => ids.includes(id))
    .flatMap((id) => EXERCISES.filter((exercise) => exercise.id === id));
}
