import { expect, test } from 'vitest';
import { parseWorkout } from '@/history/parseWorkout';
import { createManualWorkout } from './createManualWorkout';
import { type ManualEntry, parseManualEntry } from './manualEntry';

const TODAY = '2027-01-15';
const ID = '3f2a9d10-88f4-4b8e-b0c7-1a2b3c4d5e01';
const RUN: ManualEntry = { day: '2027-01-14', minutes: '30', exerciseIds: ['run'], reps: {} };

function create(changes: Partial<ManualEntry>) {
  const entry = parseManualEntry({ ...RUN, ...changes }, TODAY);

  if (entry.state === 'wrong') {
    throw new Error(`Wrong fields: ${[...entry.errors.keys()].join(', ')}`);
  }

  return createManualWorkout(ID, entry.details);
}

function findErrors(changes: Partial<ManualEntry>) {
  const entry = parseManualEntry({ ...RUN, ...changes }, TODAY);

  return entry.state === 'wrong' ? Object.fromEntries(entry.errors) : {};
}

test('gives a run added alone its own time, and no start', () => {
  expect(create({})).toEqual({
    id: ID,
    source: 'manual',
    date: '2027-01-14',
    activeSeconds: 1800,
    status: 'complete',
    stages: [{ exerciseId: 'run', number: 1, result: 'done', seconds: 1800 }],
  });
});

test('does not invent the time of a run added with other exercises', () => {
  const workout = create({ exerciseIds: ['run', 'couch'] });

  expect(workout.activeSeconds).toBe(1800);
  expect(workout.stages).toEqual([
    { exerciseId: 'couch', number: 1, side: 'left', result: 'done' },
    { exerciseId: 'couch', number: 2, side: 'right', result: 'done' },
    { exerciseId: 'run', number: 1, result: 'done' },
  ]);
});

test('records the counts that were typed, and nothing for the other sets', () => {
  const workout = create({ exerciseIds: ['push'], reps: { 'push-1': '12', 'push-3': ' 9 ', 'squat-1': '50' } });

  expect(workout.stages).toEqual([
    { exerciseId: 'push', number: 1, result: 'done', reps: 12 },
    { exerciseId: 'push', number: 2, result: 'done' },
    { exerciseId: 'push', number: 3, result: 'done', reps: 9 },
  ]);
});

test('creates a workout that can be read from the history and a backup', () => {
  const workout = create({ exerciseIds: ['push', 'cat', 'walk'], reps: { 'push-1': '100' } });

  expect(parseWorkout(JSON.parse(JSON.stringify(workout)))).toEqual(workout);
});

test('accepts today and the limits of the time', () => {
  expect(findErrors({ day: TODAY, minutes: '1' })).toEqual({});
  expect(findErrors({ minutes: '600' })).toEqual({});
});

test.each([
  { changes: { day: '' }, errors: { day: 'dayMissing' } },
  { changes: { day: '2027-01-16' }, errors: { day: 'dayInFuture' } },
  { changes: { day: '0027-01-14' }, errors: { day: 'dayTooEarly' } },
  { changes: { minutes: '' }, errors: { minutes: 'minutes' } },
  { changes: { minutes: '0' }, errors: { minutes: 'minutes' } },
  { changes: { minutes: '601' }, errors: { minutes: 'minutes' } },
  { changes: { minutes: '12.5' }, errors: { minutes: 'minutes' } },
  { changes: { exerciseIds: [] }, errors: { exercises: 'exercises' } },
  { changes: { exerciseIds: ['push'], reps: { 'push-2': '0' } }, errors: { 'push-2': 'reps' } },
  { changes: { exerciseIds: ['push'], reps: { 'push-2': '101' } }, errors: { 'push-2': 'reps' } },
] satisfies { changes: Partial<ManualEntry>; errors: object }[])('refuses $changes', ({ changes, errors }) => {
  expect(findErrors(changes)).toEqual(errors);
});
