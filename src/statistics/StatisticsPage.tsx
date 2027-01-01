import { useState } from 'react';
import type { ImportProgress } from '@/backup/ImportButton';
import { useWorkouts } from '@/history/useWorkouts';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { getStreakStart } from '@/week/getStreakStart';
import { useToday } from '@/week/useToday';
import { getStreaks, getWeekProgress } from '@/week/weeklyTargets';
import { AddWorkoutDialog } from './AddWorkoutDialog';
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
import { WeekPanel } from './WeekPanel';

type StatisticsPageProps = {
  hasWeeklyTargets: boolean;
  /** Fails when the browser refuses to delete the workout. */
  onDelete: (workout: Workout) => Promise<void>;
};

export function StatisticsPage({ hasWeeklyTargets, onDelete }: StatisticsPageProps) {
  const { texts } = useLanguage();
  const headingRef = useScreenHeading();
  const history = useWorkouts();
  const today = useToday();
  const { view, openMonth, chooseDay } = useStatisticsAddress(today);
  const [isFormOpen, setIsFormOpen] = useState(false);
  // Kept here, because the import of a workout replaces the empty page.
  const [importProgress, setImportProgress] = useState<ImportProgress>();
  const openForm = () => setIsFormOpen(true);

  function showSavedWorkout(day: string) {
    setIsFormOpen(false);
    chooseDay(day);
  }

  return (
    <>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {texts.statistics.title}
      </h1>
      {importProgress?.state === 'imported' && (
        <output className={styles.imported}>
          {texts.backup.imported(importProgress.workouts, importProgress.routines)}
        </output>
      )}
      {history.state === 'loading' && <output className={styles.loading}>{texts.statistics.loading}</output>}
      {history.state === 'failed' && (
        <div className={styles.failure} role="alert">
          <p className={styles.failureMessage}>{texts.statistics.unreadable}</p>
          <Button onClick={history.retry}>{texts.statistics.retry}</Button>
        </div>
      )}
      {history.state === 'ready' && history.workouts.length === 0 && (
        <EmptyHistory importProgress={importProgress} onImportProgress={setImportProgress} onAdd={openForm} />
      )}
      {history.state === 'ready' && history.workouts.length > 0 && (
        <div className={styles.layout}>
          {hasWeeklyTargets && (
            <div className={styles.week}>
              <WeekPanel
                progress={getWeekProgress(history.workouts, today)}
                streaks={getStreaks(history.workouts, today)}
                streakStart={getStreakStart(history.workouts, today)}
              />
            </div>
          )}
          <div className={styles.month}>
            <MonthCalendar
              month={view.month}
              today={today}
              chosenDay={view.day}
              marks={getMonthMarks(history.workouts, view.month)}
              onChooseDay={chooseDay}
              onOpenMonth={openMonth}
            />
            {view.day === undefined ? (
              <div className={styles.noDay}>
                <p className={styles.hint}>{texts.statistics.chooseDay}</p>
                <Button onClick={openForm}>{texts.manual.open}</Button>
              </div>
            ) : (
              <DayDetails
                day={view.day}
                workouts={history.workouts.filter(({ date }) => date === view.day)}
                onAdd={openForm}
                onDelete={onDelete}
              />
            )}
            <MonthPanel month={view.month} totals={getMonthTotals(history.workouts, view.month)} />
          </div>
          <div className={styles.history}>
            <ProgressPanel workouts={history.workouts} />
            <ExerciseTotalsPanel totals={getExerciseTotals(history.workouts)} />
          </div>
        </div>
      )}
      {isFormOpen && (
        <AddWorkoutDialog
          initialDay={view.day ?? today}
          today={today}
          onSaved={showSavedWorkout}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </>
  );
}
