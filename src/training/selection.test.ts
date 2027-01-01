import { expect, test } from 'vitest';
import { getActivePreset, getPresetExercises, parseSelection, toggleExercise } from './selection';

function idsOf(exercises: { id: string }[]) {
  return exercises.map((exercise) => exercise.id);
}

const STRENGTH = ['push', 'row', 'squat', 'hollow', 'hang'];

test('adds an exercise in catalogue order and removes it again', () => {
  const added = toggleExercise('push', parseSelection(['cat']));
  expect(idsOf(added)).toEqual(['push', 'cat']);

  expect(idsOf(toggleExercise('push', added))).toEqual(['cat']);
});

test('marks a preset as active exactly when the selection equals it', () => {
  const mobility = getPresetExercises('mobility');
  expect(getActivePreset(mobility, false)).toBe('mobility');

  expect(getActivePreset(toggleExercise('cat', mobility), false)).toBeUndefined();
  expect(getActivePreset(toggleExercise('push', mobility), false)).toBeUndefined();
});

test('marks no preset while a routine is chosen, also with the same exercises', () => {
  expect(getActivePreset(getPresetExercises('mobility'), true)).toBeUndefined();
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
