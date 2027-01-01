import { useState } from 'react';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Workout } from '@/history/workout';
import { formatTime } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { formatDuration } from '@/shared/formatDuration';
import { IconButton } from '@/shared/IconButton';
import { describeStageCount, describeStageValues } from './describeStages';
import { ExerciseRow } from './ExerciseRow';
import { summarizeExercises } from './summarizeExercises';
import styles from './WorkoutDetails.module.css';

type WorkoutDetailsProps = {
  workout: Workout;
  /** Fails when the browser refuses. */
  onDelete: () => Promise<void>;
};

export function WorkoutDetails({ workout, onDelete }: WorkoutDetailsProps) {
  const { language, texts } = useLanguage();
  const [deletion, setDeletion] = useState<'notStarted' | 'running' | 'failed'>('notStarted');
  const { source, startedAt, activeSeconds, status } = workout;
  const { exercises } = EXERCISE_TEXTS[language];
  const start = startedAt === undefined ? undefined : formatTime(new Date(startedAt), language);
  const title = start === undefined ? texts.day.workout : texts.day.workoutAt(start);

  async function deleteAtOnce() {
    setDeletion('running');

    try {
      await onDelete();
    } catch {
      setDeletion('failed');
    }
  }

  return (
    <article className={styles.workout} aria-label={title}>
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        <IconButton
          icon="delete"
          label={texts.day.delete(title)}
          disabled={deletion === 'running'}
          onClick={() => void deleteAtOnce()}
        />
      </div>
      {deletion === 'failed' && (
        <p className={styles.problem} role="alert">
          {texts.day.deletingFailed}
        </p>
      )}
      <p className={styles.facts}>
        {[
          formatDuration(activeSeconds, texts),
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
