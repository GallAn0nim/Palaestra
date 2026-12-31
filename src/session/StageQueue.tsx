import type { ExerciseId } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { getPlannedSeconds, isExerciseStage } from './buildStages';
import { formatClock } from './formatClock';
import styles from './StageQueue.module.css';
import type { ExerciseStage, Stage } from './types';

type StageQueueProps = {
  remainingStages: readonly Stage[];
};

export function StageQueue({ remainingStages }: StageQueueProps) {
  const { language, texts } = useLanguage();
  const stagesByExercise = groupByExercise(remainingStages.filter(isExerciseStage));

  function describeRemaining(stages: readonly ExerciseStage[]): string {
    const [first] = stages;

    if (first?.side !== undefined) {
      return texts.session.sideCount(stages.length);
    }

    const plannedSeconds = first && getPlannedSeconds(first);

    return plannedSeconds === undefined ? texts.length.sets(stages.length) : formatClock(plannedSeconds);
  }

  return (
    <section className={styles.queue} aria-labelledby="queue-title">
      <h2 id="queue-title" className={styles.title}>
        {texts.session.remainingExercises}
      </h2>
      <ol className={styles.list}>
        {[...stagesByExercise].map(([exerciseId, stages]) => (
          <li key={exerciseId} className={styles.item}>
            <span>{EXERCISE_TEXTS[language].exercises[exerciseId].name}</span>
            <span className={styles.length}>{describeRemaining(stages)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function groupByExercise(stages: readonly ExerciseStage[]): Map<ExerciseId, ExerciseStage[]> {
  const groups = new Map<ExerciseId, ExerciseStage[]>();

  for (const stage of stages) {
    groups.set(stage.exerciseId, [...(groups.get(stage.exerciseId) ?? []), stage]);
  }

  return groups;
}
