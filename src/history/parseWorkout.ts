import { isCountedInReps, isExerciseId } from '@/exercises/exercises';
import { isRecord } from '@/shared/isRecord';
import { REPS_MAX } from './settings';
import type { StageResult, Workout } from './workout';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const CALENDAR_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Checks a workout from the database or a file. Returns undefined when anything is wrong; unknown fields are dropped. */
export function parseWorkout(value: unknown): Workout | undefined {
  if (!isRecord(value) || !Array.isArray(value.stages)) {
    return undefined;
  }

  const { id, source, date, startedAt, activeSeconds, status } = value;
  const stages = value.stages.map(parseStageResult).filter((stage) => stage !== undefined);
  const areStagesCorrect = stages.length === value.stages.length && stages.some(({ result }) => result === 'done');

  if (
    !areStagesCorrect ||
    !isUuid(id) ||
    (source !== 'session' && source !== 'manual') ||
    !isCalendarDate(date) ||
    (startedAt !== undefined && !isInstant(startedAt)) ||
    !isWholeNumber(activeSeconds) ||
    (status !== 'complete' && status !== 'partial')
  ) {
    return undefined;
  }

  return { id, source, date, ...(startedAt !== undefined && { startedAt }), activeSeconds, status, stages };
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

export function isCalendarDate(value: unknown): value is string {
  return typeof value === 'string' && CALENDAR_DATE.test(value) && isInstant(`${value}T00:00:00.000Z`);
}

export function isWholeNumber(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

export function isRepCount(value: unknown): value is number {
  return isWholeNumber(value, 1, REPS_MAX);
}

function parseStageResult(value: unknown): StageResult | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { exerciseId, number, side, result, seconds, reps } = value;

  if (
    !isExerciseId(exerciseId) ||
    !isWholeNumber(number, 1) ||
    (side !== undefined && side !== 'left' && side !== 'right') ||
    (result !== 'done' && result !== 'skipped' && result !== 'notReached') ||
    (seconds !== undefined && !isWholeNumber(seconds)) ||
    (reps !== undefined && !(isRepCount(reps) && result === 'done' && isCountedInReps(exerciseId)))
  ) {
    return undefined;
  }

  return {
    exerciseId,
    number,
    ...(side !== undefined && { side }),
    result,
    ...(seconds !== undefined && { seconds }),
    ...(reps !== undefined && { reps }),
  };
}

/** A date such as 30 February is moved by `Date` to March, so it does not come back unchanged. */
function isInstant(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }

  const date = new Date(value);

  return !Number.isNaN(date.getTime()) && date.toISOString() === value;
}
