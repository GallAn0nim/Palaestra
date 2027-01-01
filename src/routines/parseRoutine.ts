import { EXERCISES } from '@/exercises/exercises';
import { isUuid } from '@/history/parseWorkout';
import { DURATION_NAMES, type Durations, parseDurations } from '@/settings/settings';
import { isRecord } from '@/shared/isRecord';
import { type Routine, ROUTINE_NAME_MAX_LENGTH } from './routine';

/** Checks a routine from the storage or a file. Drops unknown exercises; returns undefined when the rest is wrong. */
export function parseRoutine(value: unknown): Routine | undefined {
  if (!isRecord(value) || !Array.isArray(value.exerciseIds)) {
    return undefined;
  }

  const { id, durations } = value;
  const name = parseRoutineName(value.name);
  const storedIds: unknown[] = value.exerciseIds;
  const exerciseIds = EXERCISES.map((exercise) => exercise.id).filter((exerciseId) => storedIds.includes(exerciseId));

  if (!isUuid(id) || name === undefined || exerciseIds.length === 0) {
    return undefined;
  }

  if (durations === undefined) {
    return { id, name, exerciseIds };
  }

  const ownDurations = isRecord(durations) ? parseDurations(durations) : {};

  return hasAllDurations(ownDurations) ? { id, name, exerciseIds, durations: ownDurations } : undefined;
}

/** Returns the name without spaces around it, or undefined when it is empty or too long. */
export function parseRoutineName(value: unknown): string | undefined {
  const name = typeof value === 'string' ? value.trim() : '';

  return name !== '' && name.length <= ROUTINE_NAME_MAX_LENGTH ? name : undefined;
}

function hasAllDurations(durations: Partial<Durations>): durations is Durations {
  return DURATION_NAMES.every((name) => durations[name] !== undefined);
}
