import { createWorkout } from '@/history/createWorkout';
import { SaveFailure } from '@/history/SaveFailure';
import type { SavingProgress } from '@/history/useWorkoutSaving';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { formatDuration } from '@/shared/formatDuration';
import { useScreenHeading } from '@/shared/useScreenHeading';
import type { WeekProgress } from '@/week/weeklyTargets';
import { WeekTargets } from '@/week/WeekTargets';
import { compareResults } from './compareResults';
import { RecordedReps } from './RecordedReps';
import { type SessionState, summarize } from './sessionReducer';
import { SessionResults } from './SessionResults';
import styles from './SummaryPage.module.css';

type SummaryPageProps = {
  session: SessionState;
  /** Undefined until the history is read. */
  earlierWorkouts: readonly Workout[] | undefined;
  /** The week of this workout; undefined until the workout is in the history, or when the targets are hidden. */
  weekProgress: WeekProgress | undefined;
  onRecordReps: (stageIndex: number, reps: number | undefined) => void;
  saving: SavingProgress;
  onRetrySaving: () => void;
  onClose: () => void;
};

export function SummaryPage({
  session,
  earlierWorkouts,
  weekProgress,
  onRecordReps,
  saving,
  onRetrySaving,
  onClose,
}: SummaryPageProps) {
  const { texts } = useLanguage();
  const headingRef = useScreenHeading();
  const summary = summarize(session);
  const workout = createWorkout(session);
  const comparisons = workout && earlierWorkouts ? compareResults(workout, earlierWorkouts) : [];
  const { title, message } = summary.wasEndedEarly ? texts.summary.endedEarly : texts.summary.completed;

  return (
    <section className={styles.summary}>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {title}
      </h1>
      <p className={styles.message}>{message}</p>
      <dl className={styles.results}>
        <div className={styles.result}>
          <dt>{texts.summary.time}</dt>
          <dd>{formatDuration(summary.seconds, texts)}</dd>
        </div>
        <div className={styles.result}>
          <dt>{texts.summary.doneStages}</dt>
          <dd>{texts.summary.countOf(summary.doneCount, summary.totalCount)}</dd>
        </div>
        <div className={styles.result}>
          <dt>{texts.summary.skippedStages}</dt>
          <dd>{summary.skippedCount}</dd>
        </div>
      </dl>
      <SessionResults comparisons={comparisons} />
      {earlierWorkouts !== undefined && (
        <RecordedReps session={session} earlierWorkouts={earlierWorkouts} onRecord={onRecordReps} />
      )}
      {weekProgress !== undefined && saving.state !== 'failed' && (
        <section className={styles.week} aria-labelledby="workout-week-title">
          <h2 id="workout-week-title" className={styles.weekTitle}>
            {texts.summary.week}
          </h2>
          <WeekTargets progress={weekProgress} />
        </section>
      )}
      {saving.state === 'failed' ? (
        <SaveFailure workout={saving.workout} onRetry={onRetrySaving} />
      ) : (
        <output className={styles.saving}>{texts.summary[saving.state]}</output>
      )}
      <Button variant="primary" disabled={saving.state === 'saving'} onClick={onClose}>
        {texts.summary.close}
      </Button>
    </section>
  );
}
