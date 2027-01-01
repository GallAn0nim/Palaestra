import { expect, test } from 'vitest';
import { buildDoneStage, buildWorkout } from '@/history/fixtures/buildWorkout';
import type { Workout } from '@/history/workout';
import { addDays, addWeeks } from '@/shared/calendarDays';
import { getStreaks, getWeekProgress, isTargetReached } from './weeklyTargets';

const MONDAY = '2027-01-11';
const TUESDAY = '2027-01-12';

/** Three days: strength on two of them, mobility on all, and a run on the last. */
function buildWeekOnTarget(monday: string): Workout[] {
  return [
    buildWorkout(monday, [buildDoneStage('push'), buildDoneStage('cat')]),
    buildWorkout(addDays(monday, 2), [buildDoneStage('row'), buildDoneStage('dog')]),
    buildWorkout(addDays(monday, 6), [buildDoneStage('deep'), buildDoneStage('run')]),
  ];
}

function buildWeeksOnTarget(...mondays: string[]): Workout[] {
  return mondays.flatMap(buildWeekOnTarget);
}

const threeEarlierWeeks = buildWeeksOnTarget(addWeeks(MONDAY, -3), addWeeks(MONDAY, -2), addWeeks(MONDAY, -1));

test('counts a day with two strength workouts once', () => {
  const workouts = [
    buildWorkout(TUESDAY, [buildDoneStage('push')]),
    buildWorkout(TUESDAY, [buildDoneStage('squat')]),
    buildWorkout(addDays(MONDAY, -1), [buildDoneStage('push')]),
  ];

  expect(getWeekProgress(workouts, TUESDAY)).toEqual({ strength: 1, mobility: 0, cardio: 0 });
});

test('counts more days than the target', () => {
  const workouts = [0, 1, 2, 3, 4].map((index) => buildWorkout(addDays(MONDAY, index), [buildDoneStage('cat')]));
  const progress = getWeekProgress(workouts, '2027-01-17');

  expect(progress.mobility).toBe(5);
  expect(isTargetReached(progress, 'mobility')).toBe(true);
  expect(isTargetReached(progress, 'strength')).toBe(false);
});

test('counts a run but not a walk towards cardio', () => {
  expect(getWeekProgress([buildWorkout(TUESDAY, [buildDoneStage('walk')])], TUESDAY).cardio).toBe(0);
  expect(getWeekProgress([buildWorkout(TUESDAY, [buildDoneStage('run')])], TUESDAY).cardio).toBe(1);
});

test('has no streak without workouts', () => {
  expect(getStreaks([], TUESDAY)).toEqual({ current: 0, longest: 0 });
});

test('an unfinished week does not break the streak', () => {
  expect(getStreaks(threeEarlierWeeks, TUESDAY)).toEqual({ current: 3, longest: 3 });
});

test('the current week adds to the streak once it reached the targets', () => {
  expect(getStreaks([...threeEarlierWeeks, ...buildWeekOnTarget(MONDAY)], '2027-01-17')).toEqual({
    current: 4,
    longest: 4,
  });
});

test('a missed week ends the current streak and leaves the longest', () => {
  const missedLastWeek = buildWeeksOnTarget(addWeeks(MONDAY, -4), addWeeks(MONDAY, -3), addWeeks(MONDAY, -2));
  const lastWeekWithoutMobility = buildWorkout(addWeeks(MONDAY, -1), [buildDoneStage('push'), buildDoneStage('run')]);
  const history = [...missedLastWeek, lastWeekWithoutMobility];

  expect(getStreaks(history, TUESDAY)).toEqual({ current: 0, longest: 3 });
  expect(getStreaks([...history, ...buildWeekOnTarget(MONDAY)], '2027-01-17')).toEqual({ current: 1, longest: 3 });
});

test('does not depend on the order of the history', () => {
  expect(getStreaks([...threeEarlierWeeks].reverse(), TUESDAY).current).toBe(3);
});

test.each([
  { name: 'the turn of the year', monday: '2026-12-28', today: '2027-01-03' },
  { name: 'the change to summer time', monday: '2027-03-22', today: '2027-03-28' },
  { name: 'the change to winter time', monday: '2027-10-25', today: '2027-10-31' },
])('a week with $name is one week and follows the one before', ({ monday, today }) => {
  const workouts = buildWeeksOnTarget(addWeeks(monday, -1), monday, addWeeks(monday, 1));

  expect(getWeekProgress(workouts, today)).toEqual({ strength: 2, mobility: 3, cardio: 1 });
  expect(getStreaks(workouts, today).current).toBe(2);
  expect(getStreaks(workouts, addDays(today, 7)).current).toBe(3);
});
