import { type Group, GROUPS } from '@/exercises/exercises';
import type { Workout } from '@/history/workout';
import { getMonday, getWeekDays } from '@/shared/calendarDays';
import { getMissingDays, getWeekProgress, isTargetReached, isTrainedOn } from './weeklyTargets';

/** What it takes to start a streak: days of this week, or waiting for the next one. */
export type StreakStart = { state: 'thisWeek'; missing: { group: Group; days: number }[] } | { state: 'nextWeek' };

export function getStreakStart(workouts: readonly Workout[], today: string): StreakStart {
  const progress = getWeekProgress(workouts, today);
  const daysLeft = getWeekDays(getMonday(today)).filter((day) => day >= today).length;
  const missing = GROUPS.filter((group) => !isTargetReached(progress, group)).map((group) => ({
    group,
    days: getMissingDays(progress, group),
  }));
  const fitsThisWeek = missing.every(
    ({ group, days }) => days <= (isTrainedOn(workouts, group, today) ? daysLeft - 1 : daysLeft),
  );

  return fitsThisWeek ? { state: 'thisWeek', missing } : { state: 'nextWeek' };
}
