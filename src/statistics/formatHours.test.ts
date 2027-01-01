import { expect, test } from 'vitest';
import { en } from '@/i18n/en';
import { formatHours } from './formatHours';

test.each([
  [0, '0 min'],
  [2849, '47 min'],
  [7200, '2 h'],
  [19859, '5 h 30 min'],
])('writes %i seconds as %s', (seconds, expected) => {
  expect(formatHours(seconds, en)).toBe(expected);
});
