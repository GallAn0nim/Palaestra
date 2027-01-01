import { useRef, useState } from 'react';
import type { Exercise, ExerciseId } from '@/exercises/exercises';
import { readSnapshot } from '@/history/sessionSnapshot';
import { UnfinishedSession } from '@/history/UnfinishedSession';
import type { Workout } from '@/history/workout';
import { UpdateNotice } from '@/offline/UpdateNotice';
import { moveExercise } from '@/routines/moveExercise';
import { getRoutineExercises, type Routine } from '@/routines/routine';
import { RoutineDetails } from '@/routines/RoutineDetails';
import { parseRoutineHash } from '@/routines/routinesAddress';
import { RoutinesPage } from '@/routines/RoutinesPage';
import { deleteRoutines, saveRoutine } from '@/routines/routineStore';
import { useRoutines } from '@/routines/useRoutines';
import { SessionPage } from '@/session/SessionPage';
import { type SessionState, startSession } from '@/session/sessionReducer';
import { unlockSounds } from '@/session/sounds';
import type { Stage } from '@/session/types';
import { SettingsDialog } from '@/settings/SettingsDialog';
import { useSettings } from '@/settings/useSettings';
import { replaceHash, useHash } from '@/shared/useHash';
import { StatisticsPage } from '@/statistics/StatisticsPage';
import { UndoMessage } from '@/statistics/UndoMessage';
import { useDeletedWorkouts } from '@/statistics/useDeletedWorkouts';
import { StartPage } from '@/training/StartPage';
import { useSelection } from '@/training/useSelection';
import styles from './App.module.css';
import { Header } from './Header';
import { getPage, PAGE_HASHES } from './pages';

export function App() {
  const { settings, changeSettings, restoreDefaults } = useSettings();
  const { selected, chosenRoutineId, changeSelection, changeChosenRoutine } = useSelection();
  const routines = useRoutines();
  const chosenRoutine = routines.find(({ id }) => id === chosenRoutineId);
  const mainRef = useRef<HTMLElement>(null);
  const hash = useHash();
  const page = getPage(hash);
  const detailedRoutine = routines.find(({ id }) => id === parseRoutineHash(hash));
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);
  const [settingsClosedCount, setSettingsClosedCount] = useState(0);
  const [session, setSession] = useState<SessionState>();
  const { deletedWorkouts, removeWorkout, forgetWorkout, forgetAll } = useDeletedWorkouts();
  const [unfinished, setUnfinished] = useState(readSnapshot);

  function openSession(opened: SessionState) {
    if (settings.hasSounds) {
      void unlockSounds();
    }

    forgetAll();
    setUnfinished(undefined);
    setSession(opened);
  }

  function startWorkout(stages: readonly Stage[]) {
    openSession(startSession(crypto.randomUUID(), stages, Date.now()));

    // Exercises changed after choosing a routine are meant only for this session.
    if (chosenRoutine !== undefined) {
      changeSelection(getRoutineExercises(chosenRoutine));
    }
  }

  /** Back may have changed the address during the session, but the way out always leads to training. */
  function closeSession(unsaved?: SessionState) {
    replaceHash(PAGE_HASHES.training);
    setSession(undefined);
    setUnfinished(unsaved);
  }

  function chooseExercises(exercises: Exercise[]) {
    changeSelection(exercises);
    changeChosenRoutine(undefined);
  }

  function chooseRoutine(routine: Routine) {
    changeSelection(getRoutineExercises(routine));
    changeChosenRoutine(routine.id);
  }

  function saveRoutineAndSelection(routine: Routine) {
    saveRoutine(routine);

    if (routine.id === chosenRoutineId) {
      changeSelection(getRoutineExercises(routine));
    }
  }

  /** Exercises changed on the start page for one session stay changed. */
  function moveRoutineExercise(routine: Routine, id: ExerciseId, place: number) {
    saveRoutine({ ...routine, exerciseIds: moveExercise(routine.exerciseIds, id, place) });
  }

  function deleteRoutineAndChoice({ id }: Routine) {
    deleteRoutines([id]);

    if (id === chosenRoutineId) {
      changeChosenRoutine(undefined);
    }
  }

  function closeUndoMessage(workout: Workout, hadFocus: boolean) {
    // The focus goes back to the page instead of disappearing together with the message.
    if (hadFocus) {
      mainRef.current?.focus({ preventScroll: true });
    }

    forgetWorkout(workout);
  }

  function closeSettings() {
    setAreSettingsOpen(false);
    setSettingsClosedCount(settingsClosedCount + 1);
  }

  return (
    <>
      {/* A session needs the whole height of a phone, and has no settings to open. */}
      {session === undefined && (
        <Header page={unfinished === undefined ? page : undefined} onOpenSettings={() => setAreSettingsOpen(true)} />
      )}
      <main ref={mainRef} className={styles.main} tabIndex={-1}>
        {session !== undefined && (
          <SessionPage
            initialState={session}
            hasSounds={settings.hasSounds}
            hasAnimations={settings.hasAnimations}
            hasWeeklyTargets={settings.hasWeeklyTargets}
            onChangeSounds={(hasSounds) => changeSettings({ hasSounds })}
            onClose={closeSession}
          />
        )}
        {session === undefined && unfinished !== undefined && (
          <UnfinishedSession
            session={unfinished}
            onResume={() => openSession(unfinished)}
            onClose={() => closeSession()}
          />
        )}
        {session === undefined && unfinished === undefined && <UpdateNotice />}
        {session === undefined && unfinished === undefined && page === 'routines' && detailedRoutine === undefined && (
          <RoutinesPage
            routines={routines}
            settings={settings}
            onSave={saveRoutineAndSelection}
            onDelete={deleteRoutineAndChoice}
          />
        )}
        {session === undefined && unfinished === undefined && detailedRoutine !== undefined && (
          <RoutineDetails
            key={detailedRoutine.id}
            routine={detailedRoutine}
            settings={settings}
            onSave={saveRoutineAndSelection}
            onMoveExercise={(id, place) => moveRoutineExercise(detailedRoutine, id, place)}
          />
        )}
        {session === undefined && unfinished === undefined && page === 'statistics' && (
          <StatisticsPage hasWeeklyTargets={settings.hasWeeklyTargets} onDelete={removeWorkout} />
        )}
        {session === undefined && unfinished === undefined && page === 'training' && (
          <StartPage
            selected={selected}
            routines={routines}
            chosenRoutine={chosenRoutine}
            settings={settings}
            settingsClosedCount={settingsClosedCount}
            onChangeSelection={changeSelection}
            onChooseExercises={chooseExercises}
            onChooseRoutine={chooseRoutine}
            onChangeSettings={changeSettings}
            onStart={startWorkout}
          />
        )}
      </main>
      {deletedWorkouts.length > 0 && (
        <div className={`${styles.messages} ${page === 'training' ? styles.isAboveStartBar : ''}`}>
          {deletedWorkouts.map((workout) => (
            <UndoMessage
              key={workout.id}
              workout={workout}
              onClose={(hadFocus) => closeUndoMessage(workout, hadFocus)}
            />
          ))}
        </div>
      )}
      {areSettingsOpen && (
        <SettingsDialog
          settings={settings}
          onChange={changeSettings}
          onRestoreDefaults={restoreDefaults}
          onClose={closeSettings}
        />
      )}
    </>
  );
}
