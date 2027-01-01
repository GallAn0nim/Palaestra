import { listenToOtherTabs, readStorage, writeStorage } from '@/shared/storage';
import { parseRoutine } from './parseRoutine';
import type { Routine } from './routine';

const STORAGE_KEY = 'routines';

const listeners = new Set<() => void>();
/** Kept in memory as well, so that routines work until the page is closed when the browser refuses to store them. */
let routines = readRoutines();
let isStored = true;
listenToOtherTabs(STORAGE_KEY, () => {
  routines = readRoutines();
  isStored = true;
  notifyListeners();
});

/** In the order in which they were added. The same list is returned until something changes. */
export function getRoutines(): readonly Routine[] {
  return routines;
}

/** False when the browser refused the last change, so it will be gone after the page is closed. */
export function areRoutinesStored(): boolean {
  return isStored;
}

/** Replaces the routine with the same id, or adds a new one at the end. */
export function saveRoutine(routine: Routine): void {
  const isKnown = routines.some(({ id }) => id === routine.id);

  changeRoutines(
    isKnown ? routines.map((current) => (current.id === routine.id ? routine : current)) : [...routines, routine],
  );
}

/**
 * Adds the routines that are not on the device yet and returns them.
 * Returns undefined and adds nothing when the browser refuses to store them.
 */
export function addMissingRoutines(imported: readonly Routine[]): readonly Routine[] | undefined {
  const missing = imported.filter((routine) => !routines.some(({ id }) => id === routine.id));

  if (missing.length === 0) {
    return [];
  }

  const changed = [...routines, ...missing];

  if (!writeStorage(STORAGE_KEY, changed)) {
    return undefined;
  }

  routines = changed;
  isStored = true;
  notifyListeners();

  return missing;
}

export function deleteRoutines(ids: readonly string[]): void {
  changeRoutines(routines.filter(({ id }) => !ids.includes(id)));
}

/** Calls the listener after every change, also from another tab. Returns a function that stops it. */
export function subscribeToRoutines(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

function changeRoutines(changed: readonly Routine[]) {
  routines = changed;
  isStored = writeStorage(STORAGE_KEY, changed);
  notifyListeners();
}

function readRoutines(): readonly Routine[] {
  const stored = readStorage(STORAGE_KEY);

  return Array.isArray(stored) ? stored.map(parseRoutine).filter((routine) => routine !== undefined) : [];
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}
