import { type Exercise, EXERCISES, type ExerciseId } from '@/exercises/exercises';
import { isCalendarDate } from '@/history/parseWorkout';
import { REPS_MAX } from '@/history/settings';
import { parseWithinRange } from '@/shared/parseWithinRange';
import { EARLIEST_MANUAL_DAY, MANUAL_MINUTES } from './settings';

/** What the person typed and chose in the form. */
export type ManualEntry = {
  day: string;
  minutes: string;
  exerciseIds: readonly ExerciseId[];
  /** Typed counts by the field of their set; a missing one was not recorded. */
  reps: Readonly<Record<string, string>>;
};

/** A correct entry. */
export type ManualDetails = {
  day: string;
  minutes: number;
  exercises: readonly Exercise[];
  reps: ReadonlyMap<string, number>;
};

export type EntryError = 'dayMissing' | 'dayTooEarly' | 'dayInFuture' | 'minutes' | 'exercises' | 'reps';

type ParsedEntry =
  | { state: 'correct'; details: ManualDetails }
  /** By the name of the field, in the order of the form. */
  | { state: 'wrong'; errors: ReadonlyMap<string, EntryError> };

export function getRepsField(exerciseId: ExerciseId, setNumber: number): string {
  return `${exerciseId}-${setNumber}`;
}

export function parseManualEntry(entry: ManualEntry, today: string): ParsedEntry {
  const errors = new Map<string, EntryError>();
  const dayError = findDayError(entry.day, today);
  const minutes = parseWithinRange(entry.minutes, MANUAL_MINUTES.min, MANUAL_MINUTES.max);
  const exercises = EXERCISES.filter(({ id }) => entry.exerciseIds.includes(id));
  const reps = new Map<string, number>();

  if (dayError !== undefined) {
    errors.set('day', dayError);
  }

  if (minutes === undefined) {
    errors.set('minutes', 'minutes');
  }

  if (exercises.length === 0) {
    errors.set('exercises', 'exercises');
  }

  for (const field of exercises.flatMap(getRepsFields)) {
    const typed = entry.reps[field] ?? '';
    const count = parseWithinRange(typed, 1, REPS_MAX);

    if (count !== undefined) {
      reps.set(field, count);
    } else if (typed.trim() !== '') {
      errors.set(field, 'reps');
    }
  }

  if (minutes === undefined || errors.size > 0) {
    return { state: 'wrong', errors };
  }

  return { state: 'correct', details: { day: entry.day, minutes, exercises, reps } };
}

/** Lists the fields for the counts of the sets, which only exercises counted in repetitions have. */
export function getRepsFields(exercise: Exercise): string[] {
  if (exercise.measure !== 'reps' || exercise.mode !== 'openSets') {
    return [];
  }

  return Array.from({ length: exercise.sets }, (_, index) => getRepsField(exercise.id, index + 1));
}

function findDayError(day: string, today: string): EntryError | undefined {
  if (!isCalendarDate(day)) {
    return 'dayMissing';
  }

  if (day < EARLIEST_MANUAL_DAY) {
    return 'dayTooEarly';
  }

  return day > today ? 'dayInFuture' : undefined;
}
