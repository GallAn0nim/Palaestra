import { useRef, useState } from 'react';
import { readSnapshot } from '@/history/sessionSnapshot';
import { UnfinishedSession } from '@/history/UnfinishedSession';
import type { Workout } from '@/history/workout';
import { UpdateNotice } from '@/offline/UpdateNotice';
import { RoutinesPage } from '@/routines/RoutinesPage';
import { deleteRoutine, saveRoutine } from '@/routines/routineStore';
import { useRoutines } from '@/routines/useRoutines';
import { SessionPage } from '@/session/SessionPage';
import { type SessionState, startSession } from '@/session/sessionReducer';
import { unlockSounds } from '@/session/sounds';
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
  const { selected, changeSelection } = useSelection();
  const routines = useRoutines();
  const mainRef = useRef<HTMLElement>(null);
  const page = getPage(useHash());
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

  /** Back may have changed the address during the session, but the way out always leads to training. */
  function closeSession(unsaved?: SessionState) {
    replaceHash(PAGE_HASHES.training);
    setSession(undefined);
    setUnfinished(unsaved);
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
        {session === undefined && unfinished === undefined && page === 'routines' && (
          <RoutinesPage
            routines={routines}
            settings={settings}
            onSave={saveRoutine}
            onDelete={({ id }) => deleteRoutine(id)}
          />
        )}
        {session === undefined && unfinished === undefined && page === 'statistics' && (
          <StatisticsPage hasWeeklyTargets={settings.hasWeeklyTargets} onDelete={removeWorkout} />
        )}
        {session === undefined && unfinished === undefined && page === 'training' && (
          <StartPage
            selected={selected}
            settings={settings}
            settingsClosedCount={settingsClosedCount}
            onChangeSelection={changeSelection}
            onChangeSettings={changeSettings}
            onStart={(stages) => openSession(startSession(crypto.randomUUID(), stages, Date.now()))}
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
