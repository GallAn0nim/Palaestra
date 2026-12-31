import { useState } from 'react';
import { type Exercise, GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { buildStages } from '@/session/buildStages';
import type { Stage } from '@/session/types';
import type { Settings, SettingsChoices } from '@/settings/settings';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseDetails } from './ExerciseDetails';
import { PlanPanel } from './PlanPanel';
import { PresetBar } from './PresetBar';
import { getPresetExercises, toggleExercise } from './selection';
import { StartBar } from './StartBar';
import styles from './StartPage.module.css';

type StartPageProps = {
  selected: readonly Exercise[];
  settings: Settings;
  onChangeSelection: (exercises: Exercise[]) => void;
  onChangeSettings: (changes: SettingsChoices) => void;
  onStart: (stages: readonly Stage[]) => void;
};

export function StartPage({ selected, settings, onChangeSelection, onChangeSettings, onStart }: StartPageProps) {
  const { language, texts } = useLanguage();
  const [detailed, setDetailed] = useState<Exercise>();

  const { groups } = EXERCISE_TEXTS[language];
  const stages = buildStages(selected, settings);

  function toggle(exercise: Exercise) {
    onChangeSelection(toggleExercise(exercise.id, selected));
  }

  return (
    <>
      <div className={styles.hero}>
        <h1 className={styles.title}>{texts.start.title}</h1>
        <p className={styles.subtitle}>{texts.start.subtitle}</p>
      </div>
      <div className={styles.layout}>
        <div>
          <PresetBar selected={selected} onChange={onChangeSelection} />
          {GROUPS.map((group) => (
            <section key={group} className={styles.group} aria-labelledby={`group-${group}`}>
              <div className={styles.groupHeader}>
                <h2 id={`group-${group}`} className={styles.groupName}>
                  {groups[group].name}
                </h2>
                <span className={styles.frequency}>{groups[group].frequency}</span>
              </div>
              <ul className={styles.cards}>
                {getPresetExercises(group).map((exercise) => (
                  <li key={exercise.id}>
                    <ExerciseCard
                      exercise={exercise}
                      isSelected={selected.includes(exercise)}
                      onToggle={() => toggle(exercise)}
                      onOpenDetails={() => setDetailed(exercise)}
                    />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <PlanPanel
          selected={selected}
          stages={stages}
          settings={settings}
          onChangeSettings={onChangeSettings}
          onRemove={toggle}
          onStart={() => onStart(stages)}
        />
      </div>
      <StartBar exerciseCount={selected.length} stages={stages} onStart={() => onStart(stages)} />
      {detailed !== undefined && (
        <ExerciseDetails
          exercise={detailed}
          settings={settings}
          isSelected={selected.includes(detailed)}
          onToggle={() => toggle(detailed)}
          onClose={() => setDetailed(undefined)}
        />
      )}
    </>
  );
}
