import { useState } from 'react';
import { type Exercise, GROUPS } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useWorkouts } from '@/history/useWorkouts';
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
import { WeekGuide } from './WeekGuide';

type StartPageProps = {
  selected: readonly Exercise[];
  settings: Settings;
  settingsClosedCount: number;
  onChangeSelection: (exercises: Exercise[]) => void;
  onChangeSettings: (changes: SettingsChoices) => void;
  onStart: (stages: readonly Stage[]) => void;
};

export function StartPage({
  selected,
  settings,
  settingsClosedCount,
  onChangeSelection,
  onChangeSettings,
  onStart,
}: StartPageProps) {
  const { language, texts } = useLanguage();
  const history = useWorkouts();
  const [detailed, setDetailed] = useState<Exercise>();

  const { groups } = EXERCISE_TEXTS[language];
  const showsWeek = settings.hasWeeklyTargets && history.state === 'ready' && history.workouts.length > 0;
  const stages = buildStages(selected, settings);

  function toggle(exercise: Exercise) {
    onChangeSelection(toggleExercise(exercise.id, selected));
  }

  const hero = (
    <div className={styles.hero}>
      <h1 className={styles.title}>{texts.start.title}</h1>
      <p className={styles.subtitle}>{texts.start.subtitle}</p>
    </div>
  );

  // The week appears above the presets, which would otherwise move under the finger.
  if (history.state === 'loading') {
    return hero;
  }

  return (
    <>
      {hero}
      <div className={styles.layout}>
        <div>
          {showsWeek && (
            <WeekGuide workouts={history.workouts} selected={selected} onChangeSelection={onChangeSelection} />
          )}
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
          // A wrong number left in the plan is replaced by the value chosen in the settings.
          key={settingsClosedCount}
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
