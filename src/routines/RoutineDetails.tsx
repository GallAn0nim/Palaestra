import { useRef, useState, useSyncExternalStore } from 'react';
import { describeLength } from '@/exercises/describeLength';
import type { ExerciseId } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { buildStages, estimateTime, isExerciseStage } from '@/session/buildStages';
import type { DurationName, Settings } from '@/settings/settings';
import { StorageNotice } from '@/settings/StorageNotice';
import { Button } from '@/shared/Button';
import { Icon } from '@/shared/Icon';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { ExerciseRow } from './ExerciseRow';
import { getSessionSettings } from './getSessionSettings';
import { getRoutineExercises, type Routine } from './routine';
import styles from './RoutineDetails.module.css';
import { RoutineDialog } from './RoutineDialog';
import { ROUTINES_HASH } from './routinesAddress';
import { areRoutinesStored, subscribeToRoutines } from './routineStore';
import { useExerciseDrag } from './useExerciseDrag';

const BREAK_NAMES: readonly DurationName[] = ['strengthRestSeconds', 'transitionSeconds', 'preparationSeconds'];

type RoutineDetailsProps = {
  routine: Routine;
  /** The general settings. */
  settings: Settings;
  onSave: (routine: Routine) => void;
  /** The place is counted from 0. */
  onMoveExercise: (id: ExerciseId, place: number) => void;
};

/** Shows the training that a routine gives, and changes the order of its exercises. */
export function RoutineDetails({ routine, settings, onSave, onMoveExercise }: RoutineDetailsProps) {
  const { language, texts } = useLanguage();
  const headingRef = useScreenHeading();
  const areStored = useSyncExternalStore(subscribeToRoutines, areRoutinesStored);
  const listRef = useRef<HTMLOListElement>(null);
  const { draggedIndex, getShift, getHandleEvents } = useExerciseDrag(listRef, routine.exerciseIds, moveAndAnnounce);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [movedId, setMovedId] = useState<ExerciseId>();

  const exerciseTexts = EXERCISE_TEXTS[language].exercises;
  const exercises = getRoutineExercises(routine);
  const sessionSettings = getSessionSettings(settings, routine);
  const stages = buildStages(exercises, sessionSettings);
  const { minutes, hasOpenSets } = estimateTime(stages);
  const moved = exercises.find(({ id }) => id === movedId);

  function moveAndAnnounce(id: ExerciseId, place: number) {
    onMoveExercise(id, place);
    setMovedId(id);
  }

  function saveAndClose(changed: Routine) {
    onSave(changed);
    setMovedId(undefined);
    setIsFormOpen(false);
  }

  return (
    <div className={styles.details}>
      <a className={styles.back} href={ROUTINES_HASH}>
        <Icon name="back" />
        {texts.routines.title}
      </a>
      <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
        {routine.name}
      </h1>
      <StorageNotice wasRefused={!areStored} />
      <p className={styles.totals}>
        <span>{texts.exerciseCount(exercises.length)}</span>
        <span>{texts.stageCount(stages.filter(isExerciseStage).length)}</span>
      </p>
      <p className={styles.estimate}>
        {hasOpenSets ? texts.plan.estimateWithOpenSets(minutes) : texts.plan.estimate(minutes)}
      </p>
      <dl className={styles.breaks}>
        {BREAK_NAMES.map((name) => (
          <div key={name} className={styles.break}>
            <dt>{texts.settings.durations[name].label}</dt>
            <dd className={styles.breakLength}>{texts.length.seconds(sessionSettings[name])}</dd>
          </div>
        ))}
      </dl>
      <Button aria-label={texts.routines.editRoutine(routine.name)} onClick={() => setIsFormOpen(true)}>
        {texts.routines.edit}
      </Button>
      <section aria-labelledby="routine-exercises">
        <h2 id="routine-exercises" className={styles.subtitle}>
          {texts.routines.details.exercises}
        </h2>
        <ol ref={listRef} className={styles.exercises}>
          {exercises.map((exercise, place) => (
            <ExerciseRow
              key={exercise.id}
              name={exerciseTexts[exercise.id].name}
              length={describeLength(exercise, sessionSettings, texts)}
              place={place}
              exerciseCount={exercises.length}
              isDragged={place === draggedIndex}
              shift={getShift(place)}
              handleEvents={getHandleEvents(place)}
              onMove={(newPlace) => moveAndAnnounce(exercise.id, newPlace)}
            />
          ))}
        </ol>
        <p className={styles.announcement} aria-live="polite">
          {moved !== undefined &&
            texts.routines.details.moved(exerciseTexts[moved.id].name, exercises.indexOf(moved) + 1, exercises.length)}
        </p>
      </section>
      {isFormOpen && (
        <RoutineDialog
          routine={routine}
          generalDurations={settings}
          onSave={saveAndClose}
          onClose={() => setIsFormOpen(false)}
        />
      )}
    </div>
  );
}
