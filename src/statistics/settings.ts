import type { Group } from '@/exercises/exercises';

/** On how many days of a week each group should be trained. */
export const WEEKLY_TARGET_DAYS: Record<Group, number> = { strength: 2, mobility: 3, cardio: 1 };

/** How long a deleted workout can be brought back. The requirement is at least 10 seconds. */
export const UNDO_MILLISECONDS = 15_000;
