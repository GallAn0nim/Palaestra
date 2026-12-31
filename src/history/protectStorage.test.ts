import { afterEach, expect, test, vi } from 'vitest';
import savedWorkouts from './fixtures/version-1.json';
import { parseWorkout } from './parseWorkout';
import { isStorageProtected } from './protectStorage';
import { getAllWorkouts, saveWorkout } from './workoutStore';

afterEach(() => {
  vi.unstubAllGlobals();
});

function stubStorage(storage: Partial<StorageManager> | undefined) {
  vi.stubGlobal('navigator', Object.create(navigator, { storage: { value: storage } }));
}

async function saveSample() {
  const workout = parseWorkout(savedWorkouts[0]);

  if (workout === undefined) {
    throw new Error('The sample must be correct.');
  }

  await saveWorkout(workout);
}

test('asks for protection after a workout is saved, until the browser agrees', async () => {
  const persisted = vi.fn(() => Promise.resolve(false));
  const persist = vi.fn(() => Promise.resolve(true));
  stubStorage({ persisted, persist });
  await saveSample();
  await vi.waitFor(() => expect(persist).toHaveBeenCalledTimes(1));

  persisted.mockResolvedValue(true);
  await saveSample();
  await vi.waitFor(() => expect(persisted).toHaveBeenCalledTimes(2));
  expect(persist).toHaveBeenCalledTimes(1);
});

test.each([
  { name: 'refuses', storage: { persisted: () => Promise.resolve(false), persist: () => Promise.resolve(false) } },
  { name: 'does not know protection', storage: undefined },
])('saves normally when the browser $name', async ({ storage }) => {
  stubStorage(storage);
  await saveSample();

  expect(await getAllWorkouts()).toHaveLength(1);
  expect(await isStorageProtected()).toBe(false);
});
