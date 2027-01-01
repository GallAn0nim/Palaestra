import type { Measure } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { formatDuration } from '@/shared/formatDuration';
import type { ExerciseComparison } from './compareResults';
import styles from './SessionResults.module.css';

/** Says how each exercise went against the last time, and which ones are records. */
export function SessionResults({ comparisons }: { comparisons: readonly ExerciseComparison[] }) {
  const { language, texts } = useLanguage();
  const { exercises } = EXERCISE_TEXTS[language];

  if (comparisons.length === 0) {
    return null;
  }

  function formatAmount(measure: Measure, amount: number): string {
    return measure === 'reps' ? texts.length.repCount(amount) : formatDuration(amount, texts);
  }

  function describeDifference(measure: Measure, difference: number): string {
    if (difference === 0) {
      return texts.results.same;
    }

    const amount = formatAmount(measure, Math.abs(difference));

    return difference > 0 ? texts.results.more(amount) : texts.results.less(amount);
  }

  return (
    <section className={styles.results} aria-labelledby="results-title">
      <h2 id="results-title" className={styles.title}>
        {texts.results.title}
      </h2>
      <ul className={styles.list}>
        {comparisons.map(({ exercise: { id, measure }, difference, record }) => (
          <li key={id} className={styles.exercise}>
            <span className={styles.name}>{exercises[id].name}</span>{' '}
            {record !== undefined && (
              <span className={styles.record}>{texts.results.record(formatAmount(measure, record))}</span>
            )}{' '}
            {difference !== undefined && (
              <span className={styles.difference}>{describeDifference(measure, difference)}</span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
