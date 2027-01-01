import { type Exercise, type ExerciseId, EXERCISES } from '@/exercises/exercises';

type ExercisesToOrder = {
  ids: readonly ExerciseId[];
  /** All exercises of the routine, also those that are not among the ids. */
  routineIds?: readonly ExerciseId[];
};

/** Puts the exercises of the routine first, in its order, and the others after them in the order of the catalogue. */
export function orderExercises({ ids, routineIds = [] }: ExercisesToOrder): Exercise[] {
  const others = EXERCISES.map(({ id }) => id).filter((id) => !routineIds.includes(id));

  return [...routineIds, ...others]
    .filter((id) => ids.includes(id))
    .flatMap((id) => EXERCISES.filter((exercise) => exercise.id === id));
}
