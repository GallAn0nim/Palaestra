import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Workout } from '@/history/workout';
import { formatTime } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { formatClock } from '@/session/formatClock';
import { describeStageCount, describeStageValues } from './describeStages';
import { ExerciseRow } from './ExerciseRow';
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
        {summarizeExercises(workout).map(({ exercise, doneStages, skippedCount }) => (
          <ExerciseRow
            key={exercise.id}
            name={exercises[exercise.id].name}
            count={doneStages.length > 0 ? describeStageCount(exercise, doneStages.length, texts) : undefined}
            value={describeStageValues(exercise, doneStages, texts)}
          >
            {skippedCount > 0 && (
              <span className={styles.skipped}>
                {texts.day.skipped(describeStageCount(exercise, skippedCount, texts))}
              </span>
            )}
          </ExerciseRow>
        ))}
      </ul>
    </article>
  );
}
