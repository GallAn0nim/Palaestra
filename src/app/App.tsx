import { useState } from 'react';
import { SessionPage } from '@/session/SessionPage';
import { type SessionState, startSession } from '@/session/sessionReducer';
import { unlockSounds } from '@/session/sounds';
import type { Stage } from '@/session/types';
import { SettingsDialog } from '@/settings/SettingsDialog';
import { useSettings } from '@/settings/useSettings';
import { StartPage } from '@/training/StartPage';
import { useSelection } from '@/training/useSelection';
import styles from './App.module.css';
import { Header } from './Header';

export function App() {
  const { settings, changeSettings, restoreDefaults } = useSettings();
  const { selected, changeSelection } = useSelection();
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);
  const [settingsClosedCount, setSettingsClosedCount] = useState(0);
  const [session, setSession] = useState<SessionState>();
  const isSessionActive = session !== undefined;

  function startWorkout(stages: readonly Stage[]) {
    if (settings.hasSounds) {
      void unlockSounds();
    }

    setSession(startSession(crypto.randomUUID(), stages, Date.now()));
  }

  function closeSettings() {
    setAreSettingsOpen(false);
    setSettingsClosedCount(settingsClosedCount + 1);
  }

  return (
    <>
      <Header canOpenSettings={!isSessionActive} onOpenSettings={() => setAreSettingsOpen(true)} />
      <main className={styles.main}>
        {isSessionActive ? (
          <SessionPage
            initialState={session}
            hasSounds={settings.hasSounds}
            onChangeSounds={(hasSounds) => changeSettings({ hasSounds })}
            onClose={() => setSession(undefined)}
          />
        ) : (
          <StartPage
            // A wrong number left in the plan is replaced by the value chosen in the settings.
            key={settingsClosedCount}
            selected={selected}
            settings={settings}
            onChangeSelection={changeSelection}
            onChangeSettings={changeSettings}
            onStart={startWorkout}
          />
        )}
      </main>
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
