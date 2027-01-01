import { type Exercise, type ExerciseId, EXERCISES } from '@/exercises/exercises';
import type { Durations } from '@/settings/settings';

export const ROUTINE_NAME_MAX_LENGTH = 40;

export type Routine = {
  id: string;
  /** Trimmed, 1–40 characters. May repeat, because an imported routine can have the name of an existing one. */
  name: string;
  /** At least one, in the order of the catalogue. */
  exerciseIds: readonly ExerciseId[];
  /** Absent when the routine follows the general settings. */
  durations?: Durations;
};

export function getRoutineExercises({ exerciseIds }: Routine): Exercise[] {
  return EXERCISES.filter(({ id }) => exerciseIds.includes(id));
}
