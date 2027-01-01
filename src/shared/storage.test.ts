import { afterEach, expect, test, vi } from 'vitest';
import { isStorageAvailable, listenToOtherTabs, readStorage, writeStorage } from './storage';

afterEach(() => {
  vi.restoreAllMocks();
});

test('returns a stored value', () => {
  expect(writeStorage('example', { rest: 60 })).toBe(true);
  expect(isStorageAvailable()).toBe(true);
  expect(readStorage('example')).toEqual({ rest: 60 });
});

test('keeps its keys under the prefix of the application', () => {
  writeStorage('example', 1);

  expect(localStorage.getItem('palaestra:example')).toBe('1');
});

test('treats a missing value as undefined', () => {
  expect(readStorage('example')).toBeUndefined();
});

test('treats an unreadable value as undefined', () => {
  localStorage.setItem('palaestra:example', '{broken');

  expect(readStorage('example')).toBeUndefined();
});

test('reports that the browser refuses to store and does not fail', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });

  expect(writeStorage('example', 1)).toBe(false);
  expect(isStorageAvailable()).toBe(false);
});

test('works when the browser refuses all access to storage', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Denied', 'SecurityError');
  });

  expect(readStorage('example')).toBeUndefined();
  expect(() => writeStorage('example', 1)).not.toThrow();
  expect(isStorageAvailable()).toBe(false);
});

test.each([
  { name: 'its own value', key: 'palaestra:example', callCount: 1 },
  { name: 'another value', key: 'palaestra:other', callCount: 0 },
  { name: 'the whole storage', key: null, callCount: 1 },
])('tells about a change of $name in another tab $callCount times', ({ key, callCount }) => {
  const listener = vi.fn();
  listenToOtherTabs('example', listener);
  window.dispatchEvent(new StorageEvent('storage', { key }));

  expect(listener).toHaveBeenCalledTimes(callCount);
});
