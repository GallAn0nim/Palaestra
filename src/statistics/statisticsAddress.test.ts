import { expect, test } from 'vitest';
import { formatStatisticsHash, parseStatisticsHash } from './statisticsAddress';

const TODAY = '2027-01-15';

test('reads the month and the day that it wrote', () => {
  const view = { month: '2026-12', day: '2026-12-31' };

  expect(formatStatisticsHash(view)).toBe('#/statistics?month=2026-12&day=2026-12-31');
  expect(parseStatisticsHash(formatStatisticsHash(view), TODAY)).toEqual(view);
  expect(parseStatisticsHash(formatStatisticsHash({ month: '2026-12' }), TODAY)).toEqual({ month: '2026-12' });
});

test.each([
  '',
  '?month=2027-13',
  '?month=2027-1',
  '?month=2027-02',
  '?month=2027-01-01',
  '?month=2027-01&day=2027-01-16',
  '?month=2026-11&day=2026-11-31',
  '?month=2026-11&day=2026-12-01',
])('shows the current month for the address "%s"', (parameters) => {
  expect(parseStatisticsHash(`#/statistics${parameters}`, TODAY)).toEqual({ month: '2027-01' });
});
