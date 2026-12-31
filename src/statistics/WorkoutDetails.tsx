import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Workout } from '@/history/workout';
import { formatTime } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { formatClock } from '@/session/formatClock';
import { describeStageCount, describeStageValues } from './describeStages';
import { summarizeExercises } from './summarizeExercises';
import styles from './WorkoutDetails.module.css';

type WorkoutDetailsProps = {
  workout: Workout;
};

export function WorkoutDetails({ workout }: WorkoutDetailsProps) {
  const { language, texts } = useLanguage();
  const { source, startedAt, activeSeconds, status } = workout;
  const { exercises } = EXERCISE_TEXTS[language];
  const start = startedAt === undefined ? undefined : formatTime(new Date(startedAt), language);
  const title = start === undefined ? texts.day.workout : texts.day.workoutAt(start);

  return (
    <article className={styles.workout} aria-label={title}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.facts}>
        {[
          formatClock(activeSeconds),
          texts.day.statuses[status],
          ...(source === 'manual' ? [texts.day.manual] : []),
        ].join(' · ')}
      </p>
      <ul className={styles.exercises}>
        {summarizeExercises(workout).map(({ exercise, doneStages, skippedCount }) => {
          const values = describeStageValues(exercise, doneStages, texts);

          return (
            <li key={exercise.id} className={styles.exercise}>
              <span className={styles.name}>{exercises[exercise.id].name}</span>
              <span className={styles.results}>
                {doneStages.length > 0 && <span>{describeStageCount(exercise, doneStages.length, texts)}</span>}
                {values !== undefined && <span className={styles.values}>{values}</span>}
                {skippedCount > 0 && (
                  <span className={styles.skipped}>
                    {texts.day.skipped(describeStageCount(exercise, skippedCount, texts))}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
