import { type Exercise, type ExerciseId, EXERCISES, type Group, GROUPS } from '@/exercises/exercises';

export type Preset = Group | 'everything';

export const PRESETS: readonly Preset[] = [...GROUPS, 'everything'];

const FIRST_VISIT_PRESET: Preset = 'strength';

export function getPresetExercises(preset: Preset): Exercise[] {
  return EXERCISES.filter((exercise) => preset === 'everything' || exercise.group === preset);
}

export function isPresetActive(preset: Preset, selected: readonly Exercise[]): boolean {
  const exercises = getPresetExercises(preset);

  return exercises.length === selected.length && exercises.every((exercise) => selected.includes(exercise));
}

/** Adds the exercise or removes it, and keeps the order of the catalogue. */
export function toggleExercise(id: ExerciseId, selected: readonly Exercise[]): Exercise[] {
  return EXERCISES.filter((exercise) => selected.includes(exercise) !== (exercise.id === id));
}

export function parseSelection(stored: unknown): Exercise[] {
  if (!Array.isArray(stored)) {
    return getPresetExercises(FIRST_VISIT_PRESET);
  }

  const known = EXERCISES.filter((exercise) => stored.includes(exercise.id));
  const wasCleared = stored.length === 0;

  return known.length > 0 || wasCleared ? known : getPresetExercises(FIRST_VISIT_PRESET);
}
