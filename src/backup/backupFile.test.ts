import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Workout } from '@/history/workout';
import { addMissingWorkouts, deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { createBackupFile, importBackup } from './backupFile';
import versionOneBackup from './fixtures/version-1.json';
import { MAX_BACKUP_BYTES } from './settings';

beforeEach(async () => {
  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

function createWorkouts(count: number): Workout[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `0d9c4a52-6f0b-4b0e-8a51-${String(index).padStart(12, '0')}`,
    source: 'session',
    date: '2027-01-15',
    startedAt: '2027-01-15T17:30:00.000Z',
    activeSeconds: 600 + index,
    status: 'complete',
    stages: [{ exerciseId: 'push', number: 1, result: 'done', seconds: 40, reps: 12 }],
  }));
}

function createFile(content: unknown) {
  return new File([JSON.stringify(content)], 'backup.json');
}

test('is named after the day on which it is made', () => {
  expect(createBackupFile([], new Date(2027, 0, 15, 23, 59)).name).toBe('palaestra-2027-01-15.json');
});

test('adds missing workouts and leaves the existing ones unchanged', async () => {
  const [a, b, c] = createWorkouts(3);

  if (a === undefined || b === undefined || c === undefined) {
    throw new Error('Three workouts are needed.');
  }

  await addMissingWorkouts([a, b]);
  const file = createBackupFile([{ ...b, activeSeconds: 1 }, c], new Date());

  expect(await importBackup(file)).toEqual({ state: 'imported', addedCount: 1, existingCount: 1 });
  expect(await getAllWorkouts()).toEqual([a, b, c]);

  expect(await importBackup(file)).toEqual({ state: 'imported', addedCount: 0, existingCount: 2 });
  expect(await getAllWorkouts()).toEqual([a, b, c]);
});

test('imports a backup made by version 1', async () => {
  expect(await importBackup(createFile(versionOneBackup))).toMatchObject({ state: 'imported', addedCount: 2 });
  expect(await getAllWorkouts()).toEqual(versionOneBackup.workouts);
});

const fifty = createWorkouts(50);

test.each([
  { name: 'a file of another kind', file: new File(['%PDF-1.7'], 'invoice.pdf'), reason: 'notBackup' },
  { name: 'JSON of another application', file: createFile({ workouts: [] }), reason: 'notBackup' },
  {
    name: 'a file larger than 20 MB',
    file: new File([new Uint8Array(MAX_BACKUP_BYTES + 1)], 'backup.json'),
    reason: 'tooLarge',
  },
  {
    name: 'a backup of a newer version',
    file: createFile({ ...versionOneBackup, formatVersion: 2, workouts: 'changed' }),
    reason: 'newerVersion',
  },
  { name: 'a backup without a version', file: createFile({ app: 'palaestra', workouts: [] }), reason: 'damaged' },
  { name: 'a backup without workouts', file: createFile({ app: 'palaestra', formatVersion: 1 }), reason: 'damaged' },
  {
    name: '50 workouts of which one has an impossible date',
    file: createFile({
      ...versionOneBackup,
      workouts: fifty.map((workout, index) => (index === 30 ? { ...workout, date: '2027-02-30' } : workout)),
    }),
    reason: 'damaged',
  },
  {
    name: 'the same workout twice',
    file: createFile({ ...versionOneBackup, workouts: [...fifty, fifty[0]] }),
    reason: 'damaged',
  },
])('refuses $name as a whole', async ({ file, reason }) => {
  const [existing] = versionOneBackup.workouts;
  await importBackup(createFile({ ...versionOneBackup, workouts: [existing] }));

  expect(await importBackup(file)).toEqual({ state: 'refused', reason });
  expect(await getAllWorkouts()).toEqual([existing]);
});

test('keeps nothing from the file when the device runs out of space', async () => {
  const [existing, ...others] = fifty;

  if (existing === undefined) {
    throw new Error('A workout is needed.');
  }

  await saveWorkout(existing);
  const put = IDBObjectStore.prototype.put;
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown) {
    const request = put.call(this, value);

    if (JSON.stringify(value) === JSON.stringify(others.at(-1))) {
      this.transaction.abort();
    }

    return request;
  });

  expect(await importBackup(createBackupFile(others, new Date()))).toEqual({
    state: 'refused',
    reason: 'storageFailed',
  });
  expect(await getAllWorkouts()).toEqual([existing]);
});
