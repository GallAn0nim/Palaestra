import { useState } from 'react';
import { describeLength } from '@/exercises/describeLength';
import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { ExerciseMotion } from '@/figures/ExerciseMotion';
import { FIGURES } from '@/figures/poses';
import { FIGURE_TEXTS } from '@/figures/texts';
import { useLanguage } from '@/i18n/useLanguage';
import type { Settings } from '@/settings/settings';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';
import styles from './ExerciseDetails.module.css';

type ExerciseDetailsProps = {
  exercise: Exercise;
  settings: Settings;
  isSelected: boolean;
  onToggle: () => void;
  onClose: () => void;
};

export function ExerciseDetails({ exercise, settings, isSelected, onToggle, onClose }: ExerciseDetailsProps) {
  const { language, texts } = useLanguage();
  const { name, dose, cues } = EXERCISE_TEXTS[language].exercises[exercise.id];

  const [openedAt] = useState(() => Date.now());
  const { areas, areasTitle } = FIGURE_TEXTS[language];

  function toggleAndClose() {
    onToggle();
    onClose();
  }

  return (
    <Dialog
      title={name}
      closeLabel={texts.details.close}
      onClose={onClose}
      footer={
        <Button variant={isSelected ? 'secondary' : 'primary'} onClick={toggleAndClose}>
          {isSelected ? texts.details.remove : texts.details.add}
        </Button>
      }
    >
      <ExerciseMotion
        exerciseId={exercise.id}
        clock={{ elapsedMilliseconds: 0, measuredAt: openedAt, isRunning: true }}
        hasAnimations={settings.hasAnimations}
      />
      <dl className={styles.facts}>
        <dt>{texts.details.dose}</dt>
        <dd>{dose}</dd>
        <dt>{texts.details.inSession}</dt>
        <dd>{describeLength(exercise, settings, texts)}</dd>
        <dt>{areasTitle}</dt>
        <dd>{FIGURES[exercise.id].areas.map((area) => areas[area]).join(', ')}</dd>
      </dl>
      <h3 className={styles.heading}>{texts.details.cues}</h3>
      <ul className={styles.cues}>
        {cues.map((cue) => (
          <li key={cue}>{cue}</li>
        ))}
      </ul>
    </Dialog>
  );
}
