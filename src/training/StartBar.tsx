import { useLanguage } from '@/i18n/useLanguage';
import { estimateTime } from '@/session/buildStages';
import type { Stage } from '@/session/types';
import { Button } from '@/shared/Button';
import { Icon } from '@/shared/Icon';
import styles from './StartBar.module.css';

type StartBarProps = {
  exerciseCount: number;
  stages: readonly Stage[];
  onStart: () => void;
};

/** Keeps "Start" in reach on a phone, where the session plan is below all exercises. */
export function StartBar({ exerciseCount, stages, onStart }: StartBarProps) {
  const { texts } = useLanguage();
  const isEmpty = exerciseCount === 0;
  const { minutes, hasOpenSets } = estimateTime(stages);

  return (
    <div className={styles.bar}>
      <span className={styles.totals}>
        <strong>{texts.exerciseCount(exerciseCount)}</strong>
        {!isEmpty && (
          <span className={styles.time}>
            {hasOpenSets ? texts.plan.shortEstimateWithOpenSets(minutes) : texts.plan.shortEstimate(minutes)}
          </span>
        )}
      </span>
      <Button variant="primary" disabled={isEmpty} onClick={onStart}>
        <Icon name="play" />
        {texts.plan.startShort}
      </Button>
    </div>
  );
}
