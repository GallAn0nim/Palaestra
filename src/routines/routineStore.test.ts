import { afterEach, expect, test, vi } from 'vitest';
import { buildRoutine } from './fixtures/buildRoutine';
import { deleteRoutines, getRoutines, saveRoutine, subscribeToRoutines } from './routineStore';

const STORAGE_KEY = 'palaestra:routines';
const monday = buildRoutine();
const friday = buildRoutine({ id: '6c1d7a4f-3a1f-4a68-8e1d-2b3c4d5e6f70', name: 'Friday', exerciseIds: ['run'] });

afterEach(() => {
  vi.restoreAllMocks();
});

/** What another tab does: it stores the value, and this tab is told about it. */
function storeInAnotherTab(value: unknown) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }));
}

test('has the routines after the page is opened again', async () => {
  saveRoutine(monday);
  saveRoutine(friday);
  vi.resetModules();
  const reopenedStore = await import('./routineStore');

  expect(reopenedStore.getRoutines()).toEqual([monday, friday]);
});

test('replaces a saved routine in its place', () => {
  saveRoutine(monday);
  saveRoutine(friday);
  saveRoutine({ ...monday, name: 'Tuesday' });

  expect(getRoutines()).toEqual([{ ...monday, name: 'Tuesday' }, friday]);
});

test('deletes only the chosen routine', () => {
  saveRoutine(monday);
  saveRoutine(friday);
  deleteRoutines([monday.id]);

  expect(getRoutines()).toEqual([friday]);
});

test.each([
  { name: 'a damaged routine', stored: [{ ...monday, name: '' }, friday], expected: [friday] },
  { name: 'something that is not a list', stored: { monday }, expected: [] },
])('leaves out $name', ({ stored, expected }) => {
  storeInAnotherTab(stored);

  expect(getRoutines()).toEqual(expected);
});

test('follows a change in another tab, and keeps it with the next change here', () => {
  saveRoutine(monday);
  const listener = vi.fn();
  const unsubscribe = subscribeToRoutines(listener);
  storeInAnotherTab([monday, friday]);
  expect(listener).toHaveBeenCalledOnce();

  deleteRoutines([monday.id]);
  expect(getRoutines()).toEqual([friday]);
  unsubscribe();
});

test('keeps the routines in memory when the browser refuses to store them', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });
  saveRoutine(monday);

  expect(getRoutines()).toEqual([monday]);
});
