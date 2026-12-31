import { SaveFailure } from '@/history/SaveFailure';
import type { SavingProgress } from '@/history/useWorkoutSaving';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { formatClock } from './formatClock';
import type { SessionSummary } from './sessionReducer';
import styles from './SummaryPage.module.css';

type SummaryPageProps = {
  summary: SessionSummary;
  saving: SavingProgress;
  onRetrySaving: () => void;
  onClose: () => void;
};

export function SummaryPage({ summary, saving, onRetrySaving, onClose }: SummaryPageProps) {
  const { texts } = useLanguage();
  const headingRef = useScreenHeading();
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
          <dd>{formatClock(summary.seconds)}</dd>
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
      {saving === 'failed' ? (
        <SaveFailure onRetry={onRetrySaving} />
      ) : (
        <output className={styles.saving}>{texts.summary[saving]}</output>
      )}
      <Button variant="primary" onClick={onClose}>
        {texts.summary.close}
      </Button>
    </section>
  );
}
