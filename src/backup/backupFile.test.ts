import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import type { Workout } from '@/history/workout';
import { addMissingWorkouts, deleteWorkout, getAllWorkouts, saveWorkout } from '@/history/workoutStore';
import { buildRoutine, OWN_DURATIONS } from '@/routines/fixtures/buildRoutine';
import { deleteRoutines, getRoutines, saveRoutine } from '@/routines/routineStore';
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

const monday = buildRoutine({ durations: OWN_DURATIONS });
const friday = buildRoutine({ id: '6c1d7a4f-3a1f-4a68-8e1d-2b3c4d5e6f70', name: 'Friday', exerciseIds: ['run'] });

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
  expect(createBackupFile([], [], new Date(2027, 0, 15, 23, 59)).name).toBe('palaestra-2027-01-15.json');
});

test('adds missing workouts and leaves the existing ones unchanged', async () => {
  const [a, b, c] = createWorkouts(3);

  if (a === undefined || b === undefined || c === undefined) {
    throw new Error('Three workouts are needed.');
  }

  await addMissingWorkouts([a, b]);
  const file = createBackupFile([{ ...b, activeSeconds: 1 }, c], [], new Date());

  expect(await importBackup(file)).toMatchObject({
    state: 'imported',
    workouts: { addedCount: 1, existingCount: 1 },
  });
  expect(await getAllWorkouts()).toEqual([a, b, c]);

  expect(await importBackup(file)).toMatchObject({
    state: 'imported',
    workouts: { addedCount: 0, existingCount: 2 },
  });
  expect(await getAllWorkouts()).toEqual([a, b, c]);
});

test('imports a backup made by version 1, before routines existed', async () => {
  saveRoutine(monday);

  expect(await importBackup(createFile(versionOneBackup))).toEqual({
    state: 'imported',
    workouts: { addedCount: 2, existingCount: 0 },
    routines: { addedCount: 0, existingCount: 0 },
  });
  expect(await getAllWorkouts()).toEqual(versionOneBackup.workouts);
  expect(getRoutines()).toEqual([monday]);
});

test('brings the routines with their exercises, order and durations to another device', async () => {
  const wednesday = { ...friday, exerciseIds: ['squat', 'push'] as const };
  const result = await importBackup(createBackupFile([], [monday, wednesday], new Date()));

  expect(result).toMatchObject({ state: 'imported', routines: { addedCount: 2, existingCount: 0 } });
  expect(getRoutines()).toEqual([monday, wednesday]);
});

test('leaves a routine on the device as it is, and adds another one with the same name', async () => {
  const otherMonday = { ...friday, name: monday.name };
  saveRoutine(monday);
  const result = await importBackup(
    createBackupFile([], [{ ...monday, name: 'Older', exerciseIds: ['cat'] }, otherMonday], new Date()),
  );

  expect(result).toMatchObject({ state: 'imported', routines: { addedCount: 1, existingCount: 1 } });
  expect(getRoutines()).toEqual([monday, otherMonday]);
});

test('brings back a deleted routine', async () => {
  saveRoutine(monday);
  const file = createBackupFile([], [monday], new Date());
  deleteRoutines([monday.id]);
  await importBackup(file);

  expect(getRoutines()).toEqual([monday]);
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
    name: 'a routine without a name',
    file: createFile({ ...versionOneBackup, routines: [friday, { ...monday, name: undefined }] }),
    reason: 'damaged',
  },
  {
    name: 'the same routine twice',
    file: createFile({ ...versionOneBackup, routines: [friday, friday] }),
    reason: 'damaged',
  },
  {
    name: 'routines that are not a list',
    file: createFile({ ...versionOneBackup, routines: { friday } }),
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
  saveRoutine(monday);

  expect(await importBackup(file)).toEqual({ state: 'refused', reason });
  expect(await getAllWorkouts()).toEqual([existing]);
  expect(getRoutines()).toEqual([monday]);
});

test('keeps nothing from the file when the device runs out of space', async () => {
  const [existing, ...others] = fifty;

  if (existing === undefined) {
    throw new Error('A workout is needed.');
  }

  await saveWorkout(existing);
  saveRoutine(monday);
  const put = IDBObjectStore.prototype.put;
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown) {
    const request = put.call(this, value);

    if (JSON.stringify(value) === JSON.stringify(others.at(-1))) {
      this.transaction.abort();
    }

    return request;
  });

  expect(await importBackup(createBackupFile(others, [friday], new Date()))).toEqual({
    state: 'refused',
    reason: 'storageFailed',
  });
  expect(await getAllWorkouts()).toEqual([existing]);
  expect(getRoutines()).toEqual([monday]);
});

test('adds no workout when the browser refuses to store the routines', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('No space left', 'QuotaExceededError');
  });

  expect(await importBackup(createBackupFile(createWorkouts(1), [monday], new Date()))).toEqual({
    state: 'refused',
    reason: 'storageFailed',
  });
  expect(await getAllWorkouts()).toEqual([]);
  expect(getRoutines()).toEqual([]);
});
