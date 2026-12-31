import { expect, test } from 'vitest';
import { addDays, addMonths, getMonday, getMonthWeeks, getWeekDays } from './calendarDays';

test.each([
  { name: 'the change to summer time', monday: '2027-03-22', sunday: '2027-03-28', next: '2027-03-29' },
  { name: 'the change to winter time', monday: '2027-10-25', sunday: '2027-10-31', next: '2027-11-01' },
  { name: 'the turn of the year', monday: '2026-12-28', sunday: '2027-01-03', next: '2027-01-04' },
])('a week with $name has seven different days', ({ monday, sunday, next }) => {
  const days = getWeekDays(monday);

  expect(new Set(days).size).toBe(7);
  expect(days.at(-1)).toBe(sunday);
  expect(days.map(getMonday)).toEqual(Array(7).fill(monday));
  expect(addDays(sunday, 1)).toBe(next);
  expect(getMonday(next)).toBe(next);
});

test('moves between months of different years and lengths', () => {
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2027-01', -1)).toBe('2026-12');
  expect(addMonths('2027-03', -1)).toBe('2027-02');
});

test('lays a month out in weeks from Monday', () => {
  const weeks = getMonthWeeks('2027-01');

  expect(weeks.map(({ monday }) => monday)).toEqual([
    '2026-12-28',
    '2027-01-04',
    '2027-01-11',
    '2027-01-18',
    '2027-01-25',
  ]);
  expect(weeks[0]?.days).toEqual([
    undefined,
    undefined,
    undefined,
    undefined,
    '2027-01-01',
    '2027-01-02',
    '2027-01-03',
  ]);
  expect(weeks.flatMap(({ days }) => days).filter((day) => day !== undefined)).toHaveLength(31);
});

test('has four weeks when February starts on Monday, and 29 days in a leap year', () => {
  expect(getMonthWeeks('2027-02')).toHaveLength(4);
  expect(
    getMonthWeeks('2028-02')
      .flatMap(({ days }) => days)
      .filter((day) => day !== undefined)
      .at(-1),
  ).toBe('2028-02-29');
});
