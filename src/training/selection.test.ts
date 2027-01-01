import { expect, test } from 'vitest';
import { getPresetExercises, isPresetActive, parseSelection, toggleExercise, togglePreset } from './selection';

function idsOf(exercises: { id: string }[]) {
  return exercises.map((exercise) => exercise.id);
}

const STRENGTH = ['push', 'row', 'squat', 'hollow', 'hang'];

test('adds an exercise in catalogue order and removes it again', () => {
  const added = toggleExercise('push', parseSelection(['cat']));
  expect(idsOf(added)).toEqual(['push', 'cat']);

  expect(idsOf(toggleExercise('push', added))).toEqual(['cat']);
});

test('marks a preset as active exactly when all its exercises are selected', () => {
  const mobility = getPresetExercises('mobility');

  expect(isPresetActive('mobility', mobility)).toBe(true);
  expect(isPresetActive('mobility', toggleExercise('push', mobility))).toBe(true);
  expect(isPresetActive('mobility', toggleExercise('cat', mobility))).toBe(false);
  expect(isPresetActive('everything', mobility)).toBe(false);
});

test('adds the missing exercises of a preset in catalogue order and keeps the others', () => {
  expect(idsOf(togglePreset('strength', parseSelection(['push', 'walk'])))).toEqual([...STRENGTH, 'walk']);
});

test('removes only the exercises of an active preset', () => {
  expect(idsOf(togglePreset('strength', parseSelection([...STRENGTH, 'cat', 'walk'])))).toEqual(['cat', 'walk']);
});

test('selects strength on the first visit', () => {
  expect(idsOf(parseSelection(undefined))).toEqual(STRENGTH);
});

test.each([{ stored: 'text' }, { stored: { push: true } }, { stored: ['unknown'] }])(
  'uses the first-visit selection when nothing can be read from $stored',
  ({ stored }) => {
    expect(idsOf(parseSelection(stored))).toEqual(STRENGTH);
  },
);

test('keeps the known exercises of a damaged selection', () => {
  expect(idsOf(parseSelection(['walk', 'unknown', 7, 'cat']))).toEqual(['cat', 'walk']);
});

test('remembers that the person cleared the selection', () => {
  expect(parseSelection([])).toEqual([]);
});
