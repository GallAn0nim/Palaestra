import { expect, test } from 'vitest';
import { formatClock } from './formatClock';

test.each([
  [0, '00:00'],
  [65, '01:05'],
  [3599, '59:59'],
  [3665, '1:01:05'],
])('writes %i seconds as %s', (seconds, expected) => {
  expect(formatClock(seconds)).toBe(expected);
});
