import { expect, test } from 'vitest';
import { findPlace, findShift, limitDistance } from './dragPosition';

/** Rows with gaps of 10; the second one is higher, as with a long name. */
const rows = [
  { top: 100, height: 50 },
  { top: 160, height: 70 },
  { top: 240, height: 50 },
];

test.each([
  { start: 0, distance: 500, expected: 140 },
  { start: 0, distance: -5, expected: 0 },
  { start: 2, distance: -500, expected: -140 },
  { start: 1, distance: 20, expected: 20 },
])('moves row $start by $expected when dragged by $distance', ({ start, distance, expected }) => {
  expect(limitDistance({ rows, start, distance })).toBe(expected);
});

test.each([
  { start: 0, distance: 0, place: 0 },
  { start: 0, distance: 45, place: 0 },
  { start: 0, distance: 46, place: 1 },
  { start: 0, distance: 140, place: 2 },
  { start: 2, distance: -44, place: 2 },
  { start: 2, distance: -45, place: 1 },
  { start: 2, distance: -140, place: 0 },
  { start: 1, distance: -36, place: 0 },
  { start: 1, distance: 36, place: 2 },
])('row $start dragged by $distance lands in place $place', ({ start, distance, place }) => {
  expect(findPlace({ rows, start, distance })).toBe(place);
});

test('the passed rows make room for the dragged one', () => {
  expect([1, 2].map((index) => findShift({ rows, start: 0, distance: 60 }, index))).toEqual([-60, 0]);
  expect([0, 1].map((index) => findShift({ rows, start: 2, distance: -140 }, index))).toEqual([60, 60]);
});
