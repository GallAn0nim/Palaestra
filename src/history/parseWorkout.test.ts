import { expect, test } from 'vitest';
import savedWorkouts from './fixtures/version-1.json';
import { parseWorkout } from './parseWorkout';

const [workout] = savedWorkouts;
const stage = { exerciseId: 'push', number: 1, result: 'done', seconds: 41, reps: 12 };

test.each(savedWorkouts)('accepts the correct workout $id unchanged', (saved) => {
  expect(parseWorkout(saved)).toEqual(saved);
});

test('drops unknown fields', () => {
  const extended = { ...workout, note: '<b>', stages: [{ ...stage, weight: 20 }] };

  expect(parseWorkout(extended)).toEqual({ ...workout, stages: [stage] });
});

test.each([
  { name: 'nothing', value: undefined },
  { name: 'a list', value: [] },
  { name: 'an id that is not a UUID', value: { ...workout, id: '1' } },
  { name: 'an unknown source', value: { ...workout, source: 'watch' } },
  { name: 'an impossible date', value: { ...workout, date: '2027-02-30' } },
  { name: 'a date with a time', value: { ...workout, date: '2027-01-15T10:00' } },
  { name: 'an impossible start', value: { ...workout, startedAt: '2027-01-15T25:00:00.000Z' } },
  { name: 'a negative time', value: { ...workout, activeSeconds: -1 } },
  { name: 'an unknown status', value: { ...workout, status: 'planned' } },
  { name: 'no stages', value: { ...workout, stages: [] } },
  { name: 'no stage that was done', value: { ...workout, stages: [{ ...stage, result: 'skipped' }] } },
  { name: 'an unknown exercise', value: { ...workout, stages: [{ ...stage, exerciseId: 'burpee' }] } },
  { name: 'set number 0', value: { ...workout, stages: [{ ...stage, number: 0 }] } },
  { name: 'an unknown side', value: { ...workout, stages: [{ ...stage, side: 'top' }] } },
  { name: 'an unknown result', value: { ...workout, stages: [stage, { ...stage, result: 'failed' }] } },
  { name: 'a text instead of seconds', value: { ...workout, stages: [{ ...stage, seconds: '41' }] } },
  { name: '101 repetitions', value: { ...workout, stages: [{ ...stage, reps: 101 }] } },
  { name: 'repetitions of a hold', value: { ...workout, stages: [{ ...stage, exerciseId: 'hollow' }] } },
  { name: 'repetitions of a skipped set', value: { ...workout, stages: [stage, { ...stage, result: 'skipped' }] } },
  { name: 'half a repetition', value: { ...workout, stages: [{ ...stage, reps: 1.5 }] } },
])('refuses $name', ({ value }) => {
  expect(parseWorkout(value)).toBeUndefined();
});
