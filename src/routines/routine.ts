import type { Exercise, ExerciseId } from '@/exercises/exercises';
import type { Durations } from '@/settings/settings';
import { orderExercises } from './orderExercises';

export const ROUTINE_NAME_MAX_LENGTH = 40;

export type Routine = {
  id: string;
  /** Trimmed, 1–40 characters. May repeat, because an imported routine can have the name of an existing one. */
  name: string;
  /** At least one, each only once, in the order chosen by the person. */
  exerciseIds: readonly ExerciseId[];
  /** Absent when the routine follows the general settings. */
  durations?: Durations;
};

export function getRoutineExercises({ exerciseIds }: Routine): Exercise[] {
  return orderExercises({ ids: exerciseIds, routineIds: exerciseIds });
}
