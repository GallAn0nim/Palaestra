import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';
import { GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { formatDay, formatDayOfMonth, formatMonthOfDay, formatWeekday } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import {
  addDays,
  addMonths,
  getFirstDay,
  getMonday,
  getMonth,
  getMonthWeeks,
  getWeekDays,
} from '@/shared/calendarDays';
import { IconButton } from '@/shared/IconButton';
import { GroupMark } from '@/week/GroupMark';
import styles from './MonthCalendar.module.css';
import type { DayMarks } from './monthMarks';

const ARROW_DAYS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const NO_DAY = '\u00a0';

type MonthCalendarProps = {
  month: string;
  today: string;
  chosenDay: string | undefined;
  marks: ReadonlyMap<string, DayMarks>;
  onChooseDay: (day: string) => void;
  onOpenMonth: (month: string) => void;
};

/** One day at a time can be reached with Tab; the arrow keys, Home and End move between the days. */
export function MonthCalendar({ month, today, chosenDay, marks, onChooseDay, onOpenMonth }: MonthCalendarProps) {
  const { language, texts } = useLanguage();
  const tableRef = useRef<HTMLTableElement>(null);
  const isReturningRef = useRef(false);
  const [focusedDay, setFocusedDay] = useState<string>();
  const { groups } = EXERCISE_TEXTS[language];
  const currentMonth = getMonth(today);
  const isCurrentMonth = month === currentMonth;
  const isShown = (day: string | undefined) => day !== undefined && getMonth(day) === month;
  const tabStop = [focusedDay, chosenDay, today].find(isShown) ?? getFirstDay(month);

  // The pressed button disappears once the current month is shown, and the focus would disappear with it.
  useLayoutEffect(() => {
    if (isReturningRef.current && isCurrentMonth) {
      isReturningRef.current = false;
      tableRef.current?.querySelector<HTMLButtonElement>('[aria-current="date"]')?.focus();
    }
  }, [isCurrentMonth]);

  function returnToCurrentMonth() {
    isReturningRef.current = true;
    onOpenMonth(currentMonth);
  }

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, day: string) {
    const target = findKeyTarget(event, day);

    if (target !== undefined) {
      event.preventDefault();
      target?.focus();
    }
  }

  /** Returns undefined for other keys, and null when there is no available day in that direction. */
  function findKeyTarget({ key, currentTarget }: KeyboardEvent<HTMLButtonElement>, day: string) {
    const weekDays = currentTarget.closest('tr')?.querySelectorAll<HTMLButtonElement>('button:enabled');

    if (key === 'Home') {
      return weekDays?.[0];
    }

    if (key === 'End') {
      return weekDays?.[weekDays.length - 1];
    }

    const daysToMove = ARROW_DAYS[key];

    return daysToMove === undefined
      ? undefined
      : tableRef.current?.querySelector<HTMLButtonElement>(`[data-day="${addDays(day, daysToMove)}"]:enabled`);
  }

  function describeDay(day: string): string {
    const { groups: trainedGroups, workoutCount } = marks.get(day) ?? { groups: [], workoutCount: 0 };

    return [
      formatDay(day, language),
      ...trainedGroups.map((group) => groups[group].name),
      workoutCount === 0 ? texts.calendar.noWorkouts : texts.workoutCount(workoutCount),
    ].join(', ');
  }

  return (
    <section className={styles.calendar} aria-labelledby="calendar-title">
      <div className={styles.header}>
        <IconButton
          icon="back"
          label={texts.calendar.previousMonth}
          onClick={() => onOpenMonth(addMonths(month, -1))}
        />
        <h2 id="calendar-title" className={styles.title} aria-live="polite">
          {formatMonthOfDay(getFirstDay(month), language)}
        </h2>
        <IconButton
          icon="forward"
          label={texts.calendar.nextMonth}
          disabled={isCurrentMonth}
          onClick={() => onOpenMonth(addMonths(month, 1))}
        />
      </div>
      <table ref={tableRef} className={styles.table} role="grid" aria-labelledby="calendar-title">
        <thead>
          <tr>
            {getWeekDays(getMonday(today)).map((day) => (
              <th key={day} scope="col" className={styles.weekday} aria-label={formatWeekday(day, language, 'long')}>
                {formatWeekday(day, language, 'short')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {getMonthWeeks(month).map(({ monday, days }) => (
            <tr key={monday}>
              {getWeekDays(monday).map((weekDay, index) => {
                const day = days[index];

                if (day === undefined) {
                  return <td key={weekDay}>{NO_DAY}</td>;
                }

                return (
                  <td key={weekDay} className={styles.cell} aria-selected={day === chosenDay}>
                    <button
                      type="button"
                      className={styles.day}
                      data-day={day}
                      tabIndex={day === tabStop ? 0 : -1}
                      disabled={day > today}
                      aria-label={describeDay(day)}
                      aria-current={day === today ? 'date' : undefined}
                      onFocus={() => setFocusedDay(day)}
                      onKeyDown={(event) => moveFocus(event, day)}
                      onClick={() => onChooseDay(day)}
                    >
                      <span className={styles.number}>{formatDayOfMonth(day, language)}</span>
                      <span className={styles.marks}>
                        {marks.get(day)?.groups.map((group) => (
                          <GroupMark key={group} group={group} />
                        ))}
                      </span>
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className={styles.footer}>
        <ul className={styles.legend} aria-label={texts.calendar.legend}>
          {GROUPS.map((group) => (
            <li key={group} className={styles.legendItem}>
              <GroupMark group={group} />
              {groups[group].name}
            </li>
          ))}
        </ul>
        {!isCurrentMonth && (
          <Button variant="ghost" onClick={returnToCurrentMonth}>
            {texts.calendar.currentMonth}
          </Button>
        )}
      </div>
    </section>
  );
}
