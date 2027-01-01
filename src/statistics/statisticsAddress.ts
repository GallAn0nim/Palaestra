import { isCalendarDate } from '@/history/parseWorkout';
import { getFirstDay, getMonth } from '@/shared/calendarDays';

export const STATISTICS_HASH = '#/statistics';

/** The month in the calendar and the chosen day, which always belongs to that month. */
export type StatisticsView = { month: string; day?: string };

/** An impossible or future month or day leads to the current month. */
export function parseStatisticsHash(hash: string, today: string): StatisticsView {
  const parameters = new URLSearchParams(hash.split('?')[1]);
  const currentMonth = getMonth(today);
  const month = parameters.get('month') ?? currentMonth;
  const day = parameters.get('day') ?? undefined;
  const isMonthCorrect = isCalendarDate(getFirstDay(month)) && month <= currentMonth;
  const isDayCorrect = day === undefined || (isCalendarDate(day) && day <= today && getMonth(day) === month);

  if (!isMonthCorrect || !isDayCorrect) {
    return { month: currentMonth };
  }

  return { month, ...(day !== undefined && { day }) };
}

export function formatStatisticsHash({ month, day }: StatisticsView): string {
  const parameters = new URLSearchParams({ month, ...(day !== undefined && { day }) });

  return `${STATISTICS_HASH}?${parameters}`;
}
