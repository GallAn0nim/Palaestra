/*
 * Days are texts such as 2027-01-12 and months such as 2027-01, so they can be compared as texts.
 * They are calculated in UTC, where every day has 24 hours.
 */

const DAYS_PER_WEEK = 7;
const DAY_LENGTH = 'YYYY-MM-DD'.length;
const MONTH_LENGTH = 'YYYY-MM'.length;

/** A week of a month from Monday to Sunday; days of the neighbouring months are undefined. */
export type MonthWeek = { monday: string; days: readonly (string | undefined)[] };

export function addDays(day: string, count: number): string {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + count);

  return date.toISOString().slice(0, DAY_LENGTH);
}

export function addWeeks(day: string, count: number): string {
  return addDays(day, count * DAYS_PER_WEEK);
}

export function addMonths(month: string, count: number): string {
  const date = toDate(getFirstDay(month));
  date.setUTCMonth(date.getUTCMonth() + count);

  return date.toISOString().slice(0, MONTH_LENGTH);
}

export function getMonday(day: string): string {
  const daysSinceMonday = (toDate(day).getUTCDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK;

  return addDays(day, -daysSinceMonday);
}

export function getMonth(day: string): string {
  return day.slice(0, MONTH_LENGTH);
}

export function getFirstDay(month: string): string {
  return `${month}-01`;
}

export function getWeekDays(monday: string): string[] {
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(monday, index));
}

export function getMonthWeeks(month: string): MonthWeek[] {
  const weeks: MonthWeek[] = [];
  const nextMonth = getFirstDay(addMonths(month, 1));

  for (let monday = getMonday(getFirstDay(month)); monday < nextMonth; monday = addWeeks(monday, 1)) {
    weeks.push({ monday, days: getWeekDays(monday).map((day) => (getMonth(day) === month ? day : undefined)) });
  }

  return weeks;
}

function toDate(day: string): Date {
  return new Date(`${day}T00:00:00Z`);
}
