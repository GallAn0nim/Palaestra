import { parseWorkout } from '@/history/parseWorkout';
import type { Workout } from '@/history/workout';
import { addMissingWorkouts } from '@/history/workoutStore';
import { formatLocalDate } from '@/shared/formatLocalDate';
import { isRecord } from '@/shared/isRecord';
import { MAX_BACKUP_BYTES } from './settings';

const APP_MARKER = 'palaestra';
const FORMAT_VERSION = 1;

type RefusalReason = 'tooLarge' | 'notBackup' | 'newerVersion' | 'damaged';

type BackupContent = { state: 'correct'; workouts: Workout[] } | { state: 'refused'; reason: RefusalReason };

export type ImportResult =
  | { state: 'imported'; addedCount: number; existingCount: number }
  | { state: 'refused'; reason: RefusalReason | 'storageFailed' };

export function createBackupFile(workouts: readonly Workout[], now: Date): File {
  const content = { app: APP_MARKER, formatVersion: FORMAT_VERSION, exportedAt: now.toISOString(), workouts };

  return new File([JSON.stringify(content, undefined, 2)], `palaestra-${formatLocalDate(now)}.json`, {
    type: 'application/json',
  });
}

/** Adds the workouts that are missing on this device. A wrong file or a failed storage changes nothing. */
export async function importBackup(file: File): Promise<ImportResult> {
  const content = await readBackup(file);

  if (content.state === 'refused') {
    return content;
  }

  try {
    const addedCount = await addMissingWorkouts(content.workouts);

    return { state: 'imported', addedCount, existingCount: content.workouts.length - addedCount };
  } catch {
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

  const workouts = content.formatVersion === FORMAT_VERSION ? parseWorkouts(content.workouts) : undefined;

  return workouts === undefined ? { state: 'refused', reason: 'damaged' } : { state: 'correct', workouts };
}

async function readJson(file: File): Promise<unknown> {
  try {
    return JSON.parse(await file.text());
  } catch {
    return undefined;
  }
}

/** Returns undefined when any workout is wrong or appears twice, so that no loss goes unnoticed. */
function parseWorkouts(value: unknown): Workout[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }

  const workouts = value.map(parseWorkout).filter((workout) => workout !== undefined);
  const ids = new Set(workouts.map(({ id }) => id));

  return ids.size === value.length ? workouts : undefined;
}
