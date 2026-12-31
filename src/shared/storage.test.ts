import { afterEach, expect, test, vi } from 'vitest';
import { readStorage, writeStorage } from './storage';

afterEach(() => {
  vi.restoreAllMocks();
});

test('returns a stored value', () => {
  expect(writeStorage('example', { rest: 60 })).toBe(true);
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

test('reports that the browser refuses to store', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('Denied', 'QuotaExceededError');
  });

  expect(writeStorage('example', 1)).toBe(false);
});

test('works when the browser refuses all access to storage', () => {
  vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
    throw new DOMException('Denied', 'SecurityError');
  });

  expect(readStorage('example')).toBeUndefined();
  expect(writeStorage('example', 1)).toBe(false);
});
