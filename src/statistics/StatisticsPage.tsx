import { useWorkouts } from '@/history/useWorkouts';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { DayDetails } from './DayDetails';
import { EmptyHistory } from './EmptyHistory';
import { ExerciseTotalsPanel } from './ExerciseTotalsPanel';
import { MonthCalendar } from './MonthCalendar';
import { getMonthMarks } from './monthMarks';
import { MonthPanel } from './MonthPanel';
import { ProgressPanel } from './ProgressPanel';
import styles from './StatisticsPage.module.css';
import { getExerciseTotals, getMonthTotals } from './totals';
import { useStatisticsAddress } from './useStatisticsAddress';
import { useToday } from './useToday';
import { getStreaks, getWeekProgress } from './weeklyTargets';
import { WeekPanel } from './WeekPanel';

type StatisticsPageProps = {
  /** Fails when the browser refuses to delete the workout. */
  onDelete: (workout: Workout) => Promise<void>;
};

export function StatisticsPage({ onDelete }: StatisticsPageProps) {
  const { texts } = useLanguage();
  const headingRef = useScreenHeading();
  const history = useWorkouts();
  const today = useToday();
  const { view, openMonth, chooseDay } = useStatisticsAddress(today);

  return (
    <>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {texts.statistics.title}
      </h1>
      {history.state === 'loading' && <output className={styles.loading}>{texts.statistics.loading}</output>}
      {history.state === 'failed' && (
        <div className={styles.failure} role="alert">
          <p className={styles.failureMessage}>{texts.statistics.unreadable}</p>
          <Button onClick={history.retry}>{texts.statistics.retry}</Button>
        </div>
      )}
      {history.state === 'ready' && history.workouts.length === 0 && <EmptyHistory />}
      {history.state === 'ready' && history.workouts.length > 0 && (
        <div className={styles.layout}>
          <div className={styles.column}>
            <MonthCalendar
              month={view.month}
              today={today}
              chosenDay={view.day}
              marks={getMonthMarks(history.workouts, view.month)}
              onChooseDay={chooseDay}
              onOpenMonth={openMonth}
            />
            {view.day === undefined ? (
              <p className={styles.hint}>{texts.statistics.chooseDay}</p>
            ) : (
              <DayDetails
                day={view.day}
                workouts={history.workouts.filter(({ date }) => date === view.day)}
                onDelete={onDelete}
              />
            )}
            <MonthPanel month={view.month} totals={getMonthTotals(history.workouts, view.month)} />
          </div>
          <div className={styles.column}>
            <WeekPanel
              progress={getWeekProgress(history.workouts, today)}
              streaks={getStreaks(history.workouts, today)}
            />
            <ProgressPanel workouts={history.workouts} />
            <ExerciseTotalsPanel totals={getExerciseTotals(history.workouts)} />
          </div>
        </div>
      )}
    </>
  );
}
