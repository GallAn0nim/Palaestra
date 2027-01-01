import { expect, test } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { applyDefaults } from '@/settings/settings';
import { buildStages, estimateTime, isExerciseStage } from './buildStages';
import type { Stage } from './types';

const DEFAULTS = applyDefaults({}, false);

function build(ids: ExerciseId[], changes: Partial<typeof DEFAULTS> = {}) {
  return buildStages(
    EXERCISES.filter(({ id }) => ids.includes(id)),
    { ...DEFAULTS, ...changes },
  );
}

function describe(stage: Stage) {
  return stage.kind === 'exercise'
    ? `${stage.exerciseId} ${stage.side ?? stage.number}`
    : `${stage.kind} ${stage.seconds}`;
}

test('builds a mixed session with breaks between stages and none after the last', () => {
  expect(build(['couch', 'push']).map(describe)).toEqual([
    'preparation 10',
    'push 1',
    'break 90',
    'push 2',
    'break 90',
    'push 3',
    'break 90',
    'couch left',
    'break 8',
    'couch right',
  ]);
});

test('begins with the first exercise when there is no preparation time', () => {
  expect(build(['dog'], { preparationSeconds: 0 }).map(describe)).toEqual(['dog 1']);
});

test('leaves out breaks of 0 seconds', () => {
  expect(build(['dog', 'couch'], { transitionSeconds: 0 }).map(describe)).toEqual([
    'preparation 10',
    'dog 1',
    'couch left',
    'couch right',
  ]);
});

test('marks only the break between two sides as a change of side', () => {
  const breaks = build(['dog', 'couch', 'deep']).filter((stage) => stage.kind === 'break');

  expect(breaks.map(({ next, isSideChange }) => [describe(next), isSideChange])).toEqual([
    ['couch left', false],
    ['couch right', true],
    ['deep 1', false],
  ]);
});

test('plans 15 stages for strength', () => {
  const stages = build(['push', 'row', 'squat', 'hollow', 'hang']);

  expect(stages.filter(isExerciseStage)).toHaveLength(15);
});

test('estimates full minutes of strength, with the time of the sets on top', () => {
  const exactlyTwentyMinutes = build(['push', 'row', 'squat', 'hollow', 'hang'], { strengthRestSeconds: 85 });
  const oneSecondMore = build(['push', 'row', 'squat', 'hollow', 'hang'], {
    strengthRestSeconds: 85,
    preparationSeconds: 11,
  });

  expect(estimateTime(exactlyTwentyMinutes)).toEqual({ minutes: 20, hasOpenSets: true });
  expect(estimateTime(oneSecondMore)).toEqual({ minutes: 21, hasOpenSets: true });
});

test('estimates guided repetitions, sides and times from the settings', () => {
  const durations = { preparationSeconds: 30, transitionSeconds: 15, runMinutes: 10 };

  // 30 + 30 + 15 + 30 + 15 + 600 seconds are exactly 12 minutes.
  expect(estimateTime(build(['thread', 'run'], durations))).toEqual({ minutes: 12, hasOpenSets: false });
  expect(estimateTime(build(['thread', 'run'], { ...durations, transitionSeconds: 16 })).minutes).toBe(13);
});

test('has nothing to do without exercises', () => {
  expect(build([])).toEqual([]);
});
