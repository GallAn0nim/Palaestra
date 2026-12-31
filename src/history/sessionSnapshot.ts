import { isExerciseId } from '@/exercises/exercises';
import { type FinishedStage, restoreSession, type SessionProgress, type SessionState } from '@/session/sessionReducer';
import type { ExerciseStage, Stage } from '@/session/types';
import { isRecord } from '@/shared/isRecord';
import { readStorage, removeStorage, writeStorage } from '@/shared/storage';
import { isCalendarDate, isRepCount, isUuid, isWholeNumber } from './parseWorkout';

const STORAGE_KEY = 'session';

export function writeSnapshot(progress: SessionProgress): void {
  writeStorage(STORAGE_KEY, progress);
}

/** Returns undefined when nothing is kept or when it cannot be read. */
export function readSnapshot(): SessionState | undefined {
  const progress = parseProgress(readStorage(STORAGE_KEY));

  return progress && restoreSession(progress);
}

/** Keeps the snapshot of any other session, which may have started in the meantime. */
export function removeSnapshot(sessionId: string): void {
  const stored = readStorage(STORAGE_KEY);

  if (isRecord(stored) && stored.id === sessionId) {
    removeStorage(STORAGE_KEY);
  }
}

function parseProgress(value: unknown): SessionProgress | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { id, startedAt, date, finishedMilliseconds, wasEndedEarly } = value;
  const stages = parseList(value.stages, parseStage);
  const finishedStages = parseList(value.finishedStages, parseFinishedStage);

  if (
    !isUuid(id) ||
    !isTimestamp(startedAt) ||
    !isCalendarDate(date) ||
    !isWholeNumber(finishedMilliseconds) ||
    typeof wasEndedEarly !== 'boolean' ||
    stages === undefined ||
    stages.length === 0 ||
    finishedStages === undefined ||
    finishedStages.length > stages.length
  ) {
    return undefined;
  }

  return { id, startedAt, date, stages, finishedStages, finishedMilliseconds, wasEndedEarly };
}

/** Returns undefined when the value is not a list or when any item is wrong. */
function parseList<Item>(value: unknown, parseItem: (item: unknown) => Item | undefined): Item[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const items = value.map(parseItem).filter((item) => item !== undefined);

  return items.length === value.length ? items : undefined;
}

function parseStage(value: unknown): Stage | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  if (value.kind === 'exercise') {
    return parseExerciseStage(value);
  }

  const { kind, seconds, isSideChange } = value;
  const next = parseExerciseStage(value.next);

  if (next === undefined || !isWholeNumber(seconds, 1)) {
    return undefined;
  }

  if (kind === 'preparation') {
    return { kind, seconds, next };
  }

  return kind === 'break' && typeof isSideChange === 'boolean' ? { kind, seconds, next, isSideChange } : undefined;
}

function parseExerciseStage(value: unknown): ExerciseStage | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { kind, exerciseId, number, total, side } = value;
  const timing = parseTiming(value.timing);

  if (
    kind !== 'exercise' ||
    !isExerciseId(exerciseId) ||
    !isWholeNumber(number, 1) ||
    !isWholeNumber(total, number) ||
    (side !== undefined && side !== 'left' && side !== 'right') ||
    timing === undefined
  ) {
    return undefined;
  }

  return { kind, exerciseId, number, total, ...(side !== undefined && { side }), timing };
}

function parseTiming(value: unknown): ExerciseStage['timing'] | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { mode, seconds, reps, secondsPerRep } = value;

  if (mode === 'open') {
    return { mode };
  }

  if (!isWholeNumber(seconds, 1)) {
    return undefined;
  }

  if (mode === 'timed') {
    return { mode, seconds };
  }

  return mode === 'guidedReps' && isWholeNumber(reps, 1) && isWholeNumber(secondsPerRep, 1)
    ? { mode, seconds, reps, secondsPerRep }
    : undefined;
}

function parseFinishedStage(value: unknown): FinishedStage | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const { outcome, milliseconds, reps } = value;

  if (
    (outcome !== 'done' && outcome !== 'skipped') ||
    !isWholeNumber(milliseconds) ||
    (reps !== undefined && !isRepCount(reps))
  ) {
    return undefined;
  }

  return { outcome, milliseconds, ...(reps !== undefined && { reps }) };
}

function isTimestamp(value: unknown): value is number {
  return isWholeNumber(value) && !Number.isNaN(new Date(value).getTime());
}
