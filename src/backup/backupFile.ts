import { parseWorkout } from '@/history/parseWorkout';
import type { Workout } from '@/history/workout';
import { addMissingWorkouts } from '@/history/workoutStore';
import { parseRoutine } from '@/routines/parseRoutine';
import type { Routine } from '@/routines/routine';
import { addMissingRoutines, deleteRoutines } from '@/routines/routineStore';
import { formatLocalDate } from '@/shared/formatLocalDate';
import { isRecord } from '@/shared/isRecord';
import { MAX_BACKUP_BYTES } from './settings';

const APP_MARKER = 'palaestra';
const FORMAT_VERSION = 1;

type RefusalReason = 'tooLarge' | 'notBackup' | 'newerVersion' | 'damaged';

type BackupContent =
  { state: 'correct'; workouts: Workout[]; routines: Routine[] } | { state: 'refused'; reason: RefusalReason };

type ImportCounts = { addedCount: number; existingCount: number };

export type ImportResult =
  | { state: 'imported'; workouts: ImportCounts; routines: ImportCounts }
  | { state: 'refused'; reason: RefusalReason | 'storageFailed' };

export function createBackupFile(workouts: readonly Workout[], routines: readonly Routine[], now: Date): File {
  const content = { app: APP_MARKER, formatVersion: FORMAT_VERSION, exportedAt: now.toISOString(), workouts, routines };

  return new File([JSON.stringify(content, undefined, 2)], `palaestra-${formatLocalDate(now)}.json`, {
    type: 'application/json',
  });
}

/** Adds the workouts and routines that are missing on this device. A wrong file or a failed storage changes nothing. */
export async function importBackup(file: File): Promise<ImportResult> {
  const content = await readBackup(file);

  if (content.state === 'refused') {
    return content;
  }

  const { workouts, routines } = content;
  const addedRoutines = addMissingRoutines(routines);

  if (addedRoutines === undefined) {
    return { state: 'refused', reason: 'storageFailed' };
  }

  try {
    const addedWorkoutCount = await addMissingWorkouts(workouts);

    return {
      state: 'imported',
      workouts: { addedCount: addedWorkoutCount, existingCount: workouts.length - addedWorkoutCount },
      routines: { addedCount: addedRoutines.length, existingCount: routines.length - addedRoutines.length },
    };
  } catch {
    deleteRoutines(addedRoutines.map(({ id }) => id));

    return { state: 'refused', reason: 'storageFailed' };
  }
}

async function readBackup(file: File): Promise<BackupContent> {
  if (file.size > MAX_BACKUP_BYTES) {
    return { state: 'refused', reason: 'tooLarge' };
  }

  const content = await readJson(file);

  if (!isRecord(content) || content.app !== APP_MARKER) {
    return { state: 'refused', reason: 'notBackup' };
  }

  if (typeof content.formatVersion === 'number' && content.formatVersion > FORMAT_VERSION) {
    return { state: 'refused', reason: 'newerVersion' };
  }

  const workouts = parseAll(content.workouts, parseWorkout);
  // Backups made before routines existed have no list of them.
  const routines = content.routines === undefined ? [] : parseAll(content.routines, parseRoutine);

  if (content.formatVersion !== FORMAT_VERSION || workouts === undefined || routines === undefined) {
    return { state: 'refused', reason: 'damaged' };
  }

  return { state: 'correct', workouts, routines };
}

async function readJson(file: File): Promise<unknown> {
  try {
    return JSON.parse(await file.text());
  } catch {
    return undefined;
  }
}

/** Returns undefined when any item is wrong or appears twice, so that no loss goes unnoticed. */
function parseAll<Item extends { id: string }>(
  value: unknown,
  parse: (item: unknown) => Item | undefined,
): Item[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const items = value.map(parse).filter((item) => item !== undefined);
  const ids = new Set(items.map(({ id }) => id));

  return ids.size === value.length ? items : undefined;
}
