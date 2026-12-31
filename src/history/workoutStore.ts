import { type DBSchema, type IDBPDatabase, openDB } from 'idb';
import { parseWorkout } from './parseWorkout';
import { protectStorage } from './protectStorage';
import type { Workout } from './workout';

const DATABASE_NAME = 'palaestra';
const DATABASE_VERSION = 1;
const CHANNEL_NAME = 'palaestra:workouts';

interface HistoryDatabase extends DBSchema {
  workouts: { key: string; value: Workout; indexes: { date: string } };
}

const listeners = new Set<() => void>();
const otherTabs = new BroadcastChannel(CHANNEL_NAME);
otherTabs.addEventListener('message', notifyListeners);

let connection: Promise<IDBPDatabase<HistoryDatabase>> | undefined;

/** Replaces the workout with the same id, so saving a session again never gives a second workout. */
export async function saveWorkout(workout: Workout): Promise<void> {
  const database = await connect();
  await database.put('workouts', workout);
  notifyAboutChange();
  void protectStorage();
}

/** From the oldest day to the newest. Records that cannot be read are left out, but stay in the database. */
export async function getAllWorkouts(): Promise<Workout[]> {
  const database = await connect();

  return parseStored(await database.getAllFromIndex('workouts', 'date'));
}

/**
 * Adds all workouts that are not in the history yet, or none when anything fails. Returns how many were added.
 * A record that cannot be read counts as missing, so a good copy replaces it.
 */
export async function addMissingWorkouts(workouts: readonly Workout[]): Promise<number> {
  const database = await connect();
  const transaction = database.transaction('workouts', 'readwrite');
  const existingIds = new Set(parseStored(await transaction.store.getAll()).map(({ id }) => id));
  const missing = workouts.filter(({ id }) => !existingIds.has(id));
  await Promise.all([...missing.map((workout) => transaction.store.put(workout)), transaction.done]);
  notifyAboutChange();
  void protectStorage();

  return missing.length;
}

export async function deleteWorkout(id: string): Promise<void> {
  const database = await connect();
  await database.delete('workouts', id);
  notifyAboutChange();
}

/** Calls the listener after every change, also from another tab. Returns a function that stops it. */
export function subscribeToWorkouts(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

function parseStored(records: readonly unknown[]): Workout[] {
  return records.map(parseWorkout).filter((workout) => workout !== undefined);
}

async function connect(): Promise<IDBPDatabase<HistoryDatabase>> {
  connection ??= openDB<HistoryDatabase>(DATABASE_NAME, DATABASE_VERSION, {
    upgrade(database) {
      database.createObjectStore('workouts', { keyPath: 'id' }).createIndex('date', 'date');
    },
    blocking: disconnect,
    terminated: forgetConnection,
  });

  try {
    return await connection;
  } catch (error) {
    forgetConnection();

    throw error;
  }
}

/** Lets a newer version of the application in another tab upgrade the database. */
function disconnect(_currentVersion: number, _blockedVersion: number | null, event: IDBVersionChangeEvent) {
  if (event.target instanceof IDBDatabase) {
    event.target.close();
  }

  forgetConnection();
}

function forgetConnection() {
  connection = undefined;
}

function notifyAboutChange() {
  notifyListeners();
  otherTabs.postMessage('changed');
}

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}
