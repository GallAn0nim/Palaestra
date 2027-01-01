import { expect, test } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import { getMonthMarks } from './monthMarks';

test('joins the groups of all workouts of a day', () => {
  const marks = getMonthMarks(
    [
      buildWorkout('2027-01-12', [buildDoneStage('dog')]),
      buildWorkout('2027-01-12', [buildDoneStage('push')]),
      buildWorkout('2027-02-01', [buildDoneStage('run')]),
    ],
    '2027-01',
  );

  expect([...marks]).toEqual([['2027-01-12', { groups: ['strength', 'mobility'], workoutCount: 2 }]]);
});

test('does not mark a group whose stages were all skipped or not reached', () => {
  const workout = buildWorkout('2027-01-12', [
    buildDoneStage('push'),
    { exerciseId: 'cat', number: 1, result: 'skipped', seconds: 3 },
    { exerciseId: 'run', number: 1, result: 'notReached' },
  ]);

  expect(getMonthMarks([workout], '2027-01').get('2027-01-12')?.groups).toEqual(['strength']);
});

test('marks a walk as cardio', () => {
  const marks = getMonthMarks([buildWorkout('2027-01-12', [buildDoneStage('walk')])], '2027-01');

  expect(marks.get('2027-01-12')?.groups).toEqual(['cardio']);
});
