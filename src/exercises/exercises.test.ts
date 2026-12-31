import { expect, test } from 'vitest';
import { EXERCISES, type Group, type Measure } from './exercises';
import { EXERCISE_TEXTS } from './exerciseTexts';

function idsOf(group: Group) {
  return EXERCISES.filter((exercise) => exercise.group === group).map((exercise) => exercise.id);
}

test('has 5 strength, 7 mobility and 2 cardio exercises in the order of the design', () => {
  expect(idsOf('strength')).toEqual(['push', 'row', 'squat', 'hollow', 'hang']);
  expect(idsOf('mobility')).toEqual(['cat', 'thread', 'dog', 'couch', 'deep', 'horse', 'ninety']);
  expect(idsOf('cardio')).toEqual(['run', 'walk']);
});

test('counts repetitions of push-ups, rows and squats, and measures the holds', () => {
  const idsMeasuredBy = (measure: Measure) =>
    EXERCISES.filter((exercise) => exercise.measure === measure).map(({ id }) => id);

  expect(idsMeasuredBy('reps')).toEqual(['push', 'row', 'squat']);
  expect(idsMeasuredBy('hold')).toEqual(['hollow', 'hang']);
});

test('has unique ids', () => {
  expect(new Set(EXERCISES.map((exercise) => exercise.id)).size).toBe(14);
});

test('has the modes and lengths of the design', () => {
  const lengths = Object.fromEntries(
    EXERCISES.map(({ id, group: _group, measure: _measure, ...length }) => [id, length]),
  );

  expect(lengths).toEqual({
    push: { mode: 'openSets', sets: 3 },
    row: { mode: 'openSets', sets: 3 },
    squat: { mode: 'openSets', sets: 3 },
    hollow: { mode: 'openSets', sets: 3 },
    hang: { mode: 'openSets', sets: 3 },
    cat: { mode: 'guidedReps', reps: 8, secondsPerRep: 6, hasSides: false },
    thread: { mode: 'guidedReps', reps: 6, secondsPerRep: 5, hasSides: true },
    dog: { mode: 'timed', seconds: 50, hasSides: false },
    couch: { mode: 'timed', seconds: 50, hasSides: true },
    deep: { mode: 'timed', seconds: 50, hasSides: false },
    horse: { mode: 'timed', seconds: 45, hasSides: false },
    ninety: { mode: 'timed', seconds: 35, hasSides: true },
    run: { mode: 'timedBySetting', setting: 'runMinutes' },
    walk: { mode: 'timedBySetting', setting: 'walkMinutes' },
  });
});

test.each(['pl', 'en'] as const)('has a name, a dose and three cues for every exercise in "%s"', (language) => {
  for (const { id } of EXERCISES) {
    const { name, dose, cues } = EXERCISE_TEXTS[language].exercises[id];

    expect([name, dose, ...cues].filter((text) => text.trim() !== '')).toHaveLength(5);
  }
});

test.each([
  { id: 'push', pl: 'Pompki', en: 'Push-ups' },
  { id: 'row', pl: 'Wiosłowanie na framudze', en: 'Door Frame Rows' },
  { id: 'squat', pl: 'Przysiady', en: 'Squats' },
  { id: 'hang', pl: 'Zwis na drążku', en: 'Bar Hang' },
  { id: 'run', pl: 'Spokojny bieg / marszobieg', en: 'Easy Run or Run-Walk' },
  { id: 'walk', pl: 'Spacer / bieżnia', en: 'Walk or Treadmill' },
] as const)('names $id as the design does', ({ id, pl, en }) => {
  expect(EXERCISE_TEXTS.pl.exercises[id].name).toBe(pl);
  expect(EXERCISE_TEXTS.en.exercises[id].name).toBe(en);
});
