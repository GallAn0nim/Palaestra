import { expect, test } from 'vitest';
import { buildRoutine, OWN_DURATIONS } from './fixtures/buildRoutine';
import { parseRoutine } from './parseRoutine';

const routine = buildRoutine();

test.each([
  { name: 'the general durations', correct: routine },
  { name: 'own durations', correct: buildRoutine({ durations: OWN_DURATIONS }) },
  { name: 'a name of 40 characters', correct: buildRoutine({ name: 'a'.repeat(40) }) },
])('accepts a routine with $name unchanged', ({ correct }) => {
  expect(parseRoutine(correct)).toEqual(correct);
});

test('drops unknown and repeated exercises and unknown fields, and keeps the order', () => {
  expect(parseRoutine({ ...routine, exerciseIds: ['squat', 'burpee', 'push', 'push'], note: 'x' })).toEqual(
    buildRoutine({ exerciseIds: ['squat', 'push'] }),
  );
});

test('removes spaces around the name', () => {
  expect(parseRoutine({ ...routine, name: '  Monday ' })).toEqual(routine);
});

test.each([
  { name: 'nothing', value: undefined },
  { name: 'a list', value: [] },
  { name: 'an id that is not a UUID', value: { ...routine, id: '1' } },
  { name: 'no name', value: { ...routine, name: undefined } },
  { name: 'a name of spaces', value: { ...routine, name: '   ' } },
  { name: 'a name of 41 characters', value: { ...routine, name: 'a'.repeat(41) } },
  { name: 'no exercises', value: { ...routine, exerciseIds: [] } },
  { name: 'only unknown exercises', value: { ...routine, exerciseIds: ['burpee'] } },
  { name: 'durations that are not a record', value: { ...routine, durations: 60 } },
  { name: 'a missing duration', value: { ...routine, durations: { ...OWN_DURATIONS, runMinutes: undefined } } },
  {
    name: 'a duration outside the limits',
    value: { ...routine, durations: { ...OWN_DURATIONS, strengthRestSeconds: 5 } },
  },
])('refuses $name', ({ value }) => {
  expect(parseRoutine(value)).toBeUndefined();
});
