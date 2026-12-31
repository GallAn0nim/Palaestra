import { useLanguage } from '@/i18n/useLanguage';
import { isExerciseStage } from '@/session/buildStages';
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

  return (
    <div className={styles.bar}>
      <span className={styles.totals}>
        <strong>{texts.exerciseCount(exerciseCount)}</strong>
        <span className={styles.stages}>{texts.stageCount(stages.filter(isExerciseStage).length)}</span>
      </span>
      <Button variant="primary" disabled={exerciseCount === 0} onClick={onStart}>
        <Icon name="play" />
        {texts.plan.startShort}
      </Button>
    </div>
  );
}
