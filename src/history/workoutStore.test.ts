import { openDB } from 'idb';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import savedWorkouts from './fixtures/version-1.json';
import { parseWorkout } from './parseWorkout';
import { addMissingWorkouts, deleteWorkout, getAllWorkouts, saveWorkout, subscribeToWorkouts } from './workoutStore';

const [first, second] = savedWorkouts.map(parseWorkout).filter((workout) => workout !== undefined);

if (first === undefined || second === undefined) {
  throw new Error('The sample must contain two correct workouts.');
}

const third = { ...second, id: '3f2a9d10-88f4-4b8e-b0c7-1a2b3c4d5e03', date: '2027-01-17' };

beforeEach(async () => {
  for (const { id } of await getAllWorkouts()) {
    await deleteWorkout(id);
  }
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('saving the same id twice gives one workout with the newer content', async () => {
  await saveWorkout(first);
  await saveWorkout({ ...first, status: 'complete' });

  expect(await getAllWorkouts()).toEqual([{ ...first, status: 'complete' }]);
});

test('reads workouts in the order of their days', async () => {
  await saveWorkout(second);
  await saveWorkout(first);

  expect(await getAllWorkouts()).toEqual([first, second]);
});

test('adds only the workouts that are missing and leaves the others unchanged', async () => {
  await saveWorkout(first);
  await saveWorkout(second);

  expect(await addMissingWorkouts([{ ...second, activeSeconds: 1 }, third])).toBe(1);
  expect(await getAllWorkouts()).toEqual([first, second, third]);
});

test('keeps nothing when the storage fails in the middle of adding', async () => {
  await saveWorkout(first);
  const put = IDBObjectStore.prototype.put;
  vi.spyOn(IDBObjectStore.prototype, 'put').mockImplementation(function (this: IDBObjectStore, value: unknown) {
    const request = put.call(this, value);

    if (value === third) {
      this.transaction.abort();
    }

    return request;
  });

  await expect(addMissingWorkouts([second, third])).rejects.toThrow();
  expect(await getAllWorkouts()).toEqual([first]);
});

test('works again after the database could not be opened', async () => {
  vi.resetModules();
  vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => {
    throw new DOMException('Denied', 'SecurityError');
  });
  const store = await import('./workoutStore');

  await expect(store.saveWorkout(first)).rejects.toThrow('Denied');
  await store.saveWorkout(first);
  expect(await store.getAllWorkouts()).toEqual([first]);
});

test('leaves out a damaged record until a good copy is added', async () => {
  await saveWorkout(first);
  const database = await openDB('palaestra');
  await database.put('workouts', { ...second, date: '2027-02-30' });
  database.close();

  expect(await getAllWorkouts()).toEqual([first]);

  expect(await addMissingWorkouts([first, second])).toBe(1);
  expect(await getAllWorkouts()).toEqual([first, second]);
});

test('reads a database written by version 1', async () => {
  const database = await openDB('palaestra', 1);

  for (const saved of savedWorkouts) {
    await database.put('workouts', saved);
  }

  database.close();

  expect(await getAllWorkouts()).toEqual(savedWorkouts);
});

test('tells listeners about changes until they leave', async () => {
  const listener = vi.fn();
  const unsubscribe = subscribeToWorkouts(listener);
  await saveWorkout(first);
  expect(listener).toHaveBeenCalledTimes(1);

  unsubscribe();
  await deleteWorkout(first.id);
  expect(listener).toHaveBeenCalledTimes(1);
});
