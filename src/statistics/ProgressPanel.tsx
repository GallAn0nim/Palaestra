import { useState } from 'react';
import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Workout } from '@/history/workout';
import { formatDay } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import { formatDuration } from '@/shared/formatDuration';
import { Select } from '@/shared/Select';
import { Panel } from './Panel';
import { EXERCISES_WITH_PROGRESS, getProgress } from './progress';
import { ProgressChart } from './ProgressChart';
import styles from './ProgressPanel.module.css';

export function ProgressPanel({ workouts }: { workouts: readonly Workout[] }) {
  const { language, texts } = useLanguage();
  const [chosen, setChosen] = useState<Exercise>();
  const { exercises } = EXERCISE_TEXTS[language];
  const firstWithValues = EXERCISES_WITH_PROGRESS.find((exercise) => getProgress(workouts, exercise).length > 0);
  const exercise = chosen ?? firstWithValues ?? EXERCISES_WITH_PROGRESS[0];

  if (exercise === undefined) {
    return null;
  }

  const points = getProgress(workouts, exercise);
  const [onlyPoint] = points;
  const formatValue = (value: number) =>
    exercise.measure === 'reps' ? texts.length.repCount(value) : formatDuration(value, texts);

  return (
    <Panel title={texts.progress.title}>
      <label className={styles.choice}>
        <span className={styles.label}>{texts.progress.exercise}</span>
        <Select
          value={exercise.id}
          onChange={(event) => setChosen(EXERCISES_WITH_PROGRESS.find(({ id }) => id === event.target.value))}
        >
          {EXERCISES_WITH_PROGRESS.map(({ id }) => (
            <option key={id} value={id}>
              {exercises[id].name}
            </option>
          ))}
        </Select>
      </label>
      <p className={styles.explanation}>
        {exercise.measure === 'reps' ? texts.progress.bestSet : texts.progress.longestHold}
      </p>
      {onlyPoint === undefined && <p className={styles.note}>{texts.progress.noValues}</p>}
      {onlyPoint !== undefined && points.length === 1 && (
        <p className={styles.note}>
          <strong className={styles.value}>{formatValue(onlyPoint.value)}</strong> {formatDay(onlyPoint.date, language)}
          <br />
          {texts.progress.afterNextWorkout}
        </p>
      )}
      {points.length > 1 && (
        <ProgressChart name={exercises[exercise.id].name} points={points} formatValue={formatValue} />
      )}
    </Panel>
  );
}
