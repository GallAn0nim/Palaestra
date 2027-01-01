import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Dictionary } from '@/i18n/pl';
import { useLanguage } from '@/i18n/useLanguage';
import { formatDuration } from '@/shared/formatDuration';
import { describeStageCount } from './describeStages';
import { ExerciseRow } from './ExerciseRow';
import styles from './ExerciseTotalsPanel.module.css';
import { Panel } from './Panel';
import type { ExerciseAmount, ExerciseTotals } from './totals';

export function ExerciseTotalsPanel({ totals }: { totals: readonly ExerciseTotals[] }) {
  const { language, texts } = useLanguage();
  const { exercises } = EXERCISE_TEXTS[language];

  return (
    <Panel title={texts.totals.exercises}>
      <ul className={styles.exercises}>
        {totals.map(({ exercise, doneCount, amount }) => (
          <ExerciseRow
            key={exercise.id}
            name={exercises[exercise.id].name}
            count={describeStageCount(exercise, doneCount, texts)}
            value={describeAmount(amount, texts)}
          >
            {amount?.kind === 'reps' && <span>{texts.totals.bestSet(amount.best)}</span>}
          </ExerciseRow>
        ))}
      </ul>
    </Panel>
  );
}

function describeAmount(amount: ExerciseAmount | undefined, texts: Dictionary): string | undefined {
  switch (amount?.kind) {
    case 'reps':
      return texts.totals.repetitions(texts.length.repCount(amount.total));
    case 'hold':
      return texts.totals.longestHold(formatDuration(amount.longestSeconds, texts));
    case 'time':
      return texts.totals.totalTime(formatDuration(amount.seconds, texts));
    case undefined:
      return undefined;
  }
}
