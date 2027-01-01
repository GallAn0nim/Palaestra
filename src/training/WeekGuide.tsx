import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { Icon } from '@/shared/Icon';
import { suggestGroup } from '@/week/suggestGroup';
import { useToday } from '@/week/useToday';
import { getWeekProgress } from '@/week/weeklyTargets';
import { WeekTargets } from '@/week/WeekTargets';
import { getPresetExercises, haveSameExercises } from './selection';
import styles from './WeekGuide.module.css';

type WeekGuideProps = {
  workouts: readonly Workout[];
  selected: readonly Exercise[];
  onChooseExercises: (exercises: Exercise[]) => void;
};

/** Shows how the week is going and what is worth doing today. */
export function WeekGuide({ workouts, selected, onChooseExercises }: WeekGuideProps) {
  const { language, texts } = useLanguage();
  const today = useToday();
  const suggestion = suggestGroup(workouts, today);

  return (
    <section className={styles.guide} aria-labelledby="week-title">
      <h2 id="week-title" className={styles.title}>
        {texts.week.title}
      </h2>
      <WeekTargets progress={getWeekProgress(workouts, today)} />
      {suggestion.state === 'suggested' ? (
        <button
          type="button"
          className={styles.suggestion}
          aria-pressed={haveSameExercises(getPresetExercises(suggestion.group), selected)}
          onClick={() => onChooseExercises(getPresetExercises(suggestion.group))}
        >
          {texts.week.suggestion(EXERCISE_TEXTS[language].groups[suggestion.group].name)}
          <span className={styles.check}>
            <Icon name="check" />
          </span>
        </button>
      ) : (
        <p className={styles.done}>{suggestion.state === 'doneToday' ? texts.week.doneToday : texts.week.complete}</p>
      )}
    </section>
  );
}
