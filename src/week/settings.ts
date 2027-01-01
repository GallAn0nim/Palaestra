import type { Group } from '@/exercises/exercises';

/** On how many days of a week each group should be trained. */
export const WEEKLY_TARGET_DAYS: Record<Group, number> = { strength: 2, mobility: 3, cardio: 1 };

/** How often an open page checks whether a new day has started. */
export const DAY_CHECK_MILLISECONDS = 60_000;
