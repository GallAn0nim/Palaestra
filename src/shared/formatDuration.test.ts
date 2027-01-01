import { expect, test } from 'vitest';
import { en } from '@/i18n/en';
import { pl } from '@/i18n/pl';
import { formatDuration } from './formatDuration';

test.each([
  [0, '0 s'],
  [59, '59 s'],
  [60, '1 min'],
  [1364, '22 min 44 s'],
  [1500, '25 min'],
  [3599, '59 min 59 s'],
  [3600, '1 h'],
  [3659, '1 h'],
  [3905, '1 h 5 min'],
])('writes %i seconds as %s in both languages', (seconds, expected) => {
  expect(formatDuration(seconds, en)).toBe(expected);
  expect(formatDuration(seconds, pl)).toBe(expected);
});
