import { useRef } from 'react';
import { describeLength } from '@/exercises/describeLength';
import type { Exercise } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import type { Routine } from '@/routines/routine';
import { estimateTime, isExerciseStage } from '@/session/buildStages';
import type { Stage } from '@/session/types';
import { DurationField } from '@/settings/DurationField';
import type { Settings, SettingsChoices } from '@/settings/settings';
import { StorageNotice } from '@/settings/StorageNotice';
import { Button } from '@/shared/Button';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import { Switch } from '@/shared/Switch';
import styles from './PlanPanel.module.css';

type PlanPanelProps = {
  selected: readonly Exercise[];
  stages: readonly Stage[];
  chosenRoutine: Routine | undefined;
  /** The settings of this session, with the durations of the chosen routine. */
  settings: Settings;
  onChangeSettings: (changes: SettingsChoices) => void;
  onRemove: (exercise: Exercise) => void;
  onStart: () => void;
};

export function PlanPanel({
  selected,
  stages,
  chosenRoutine,
  settings,
  onChangeSettings,
  onRemove,
  onStart,
}: PlanPanelProps) {
  const { language, texts } = useLanguage();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { exercises } = EXERCISE_TEXTS[language];

  const isEmpty = selected.length === 0;
  const { minutes, hasOpenSets } = estimateTime(stages);

  function removeAndKeepFocus(exercise: Exercise) {
    onRemove(exercise);
    headingRef.current?.focus();
  }

  return (
    <section className={styles.panel} aria-labelledby="plan-title">
      <h2 id="plan-title" ref={headingRef} className={styles.title} tabIndex={-1}>
        {texts.plan.title}
      </h2>
      {chosenRoutine !== undefined && <p className={styles.routine}>{chosenRoutine.name}</p>}
      <p className={styles.totals} aria-live="polite">
        <span>{texts.exerciseCount(selected.length)}</span>
        <span>{texts.stageCount(stages.filter(isExerciseStage).length)}</span>
      </p>
      {isEmpty ? (
        <p className={styles.note}>{texts.plan.empty}</p>
      ) : (
        <ul className={styles.exercises}>
          {selected.map((exercise) => (
            <li key={exercise.id} className={styles.exercise}>
              <span className={styles.name}>{exercises[exercise.id].name}</span>
              <span className={styles.length}>{describeLength(exercise, settings, texts)}</span>
              <IconButton
                icon="close"
                label={texts.plan.removeExercise(exercises[exercise.id].name)}
                onClick={() => removeAndKeepFocus(exercise)}
              />
            </li>
          ))}
        </ul>
      )}
      <div className={styles.settings}>
        <StorageNotice />
        {chosenRoutine?.durations === undefined ? (
          <DurationField
            name="strengthRestSeconds"
            value={settings.strengthRestSeconds}
            onChange={(strengthRestSeconds) => onChangeSettings({ strengthRestSeconds })}
          />
        ) : (
          <p className={styles.rest}>
            {texts.settings.durations.strengthRestSeconds.label}
            <span>{texts.length.seconds(settings.strengthRestSeconds)}</span>
          </p>
        )}
        <Switch
          label={texts.settings.sounds}
          isOn={settings.hasSounds}
          onChange={(hasSounds) => onChangeSettings({ hasSounds })}
        />
      </div>
      {!isEmpty && (
        <p className={styles.note}>
          {hasOpenSets ? texts.plan.estimateWithOpenSets(minutes) : texts.plan.estimate(minutes)}
        </p>
      )}
      <div className={styles.start}>
        <Button variant="primary" disabled={isEmpty} onClick={onStart}>
          <Icon name="play" />
          {texts.plan.start}
        </Button>
      </div>
    </section>
  );
}
