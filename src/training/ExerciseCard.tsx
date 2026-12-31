import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { ExercisePicture } from '@/figures/ExercisePicture';
import { useLanguage } from '@/i18n/useLanguage';
import { IconButton } from '@/shared/IconButton';
import styles from './ExerciseCard.module.css';

type ExerciseCardProps = {
  exercise: Exercise;
  isSelected: boolean;
  onToggle: () => void;
  onOpenDetails: () => void;
};

export function ExerciseCard({ exercise, isSelected, onToggle, onOpenDetails }: ExerciseCardProps) {
  const { language, texts } = useLanguage();
  const { name, dose } = EXERCISE_TEXTS[language].exercises[exercise.id];
  const doseId = `dose-${exercise.id}`;

  return (
    <div className={styles.card}>
      <label className={styles.choice}>
        <input
          className={styles.checkbox}
          type="checkbox"
          aria-label={name}
          aria-describedby={doseId}
          checked={isSelected}
          onChange={onToggle}
        />
        <span className={styles.picture}>
          <ExercisePicture exerciseId={exercise.id} />
        </span>
        <span>
          <span className={styles.name}>{name}</span>
          <span id={doseId} className={styles.dose}>
            {dose}
          </span>
        </span>
      </label>
      <IconButton icon="details" label={texts.start.openDetails(name)} onClick={onOpenDetails} />
    </div>
  );
}
