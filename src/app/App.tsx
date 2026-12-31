import { useState } from 'react';
import { readSnapshot } from '@/history/sessionSnapshot';
import { UnfinishedSession } from '@/history/UnfinishedSession';
import { SessionPage } from '@/session/SessionPage';
import { type SessionState, startSession } from '@/session/sessionReducer';
import { unlockSounds } from '@/session/sounds';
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
  const [unfinished, setUnfinished] = useState(readSnapshot);

  function openSession(opened: SessionState) {
    if (settings.hasSounds) {
      void unlockSounds();
    }

    setUnfinished(undefined);
    setSession(opened);
  }

  function closeSession(unsaved?: SessionState) {
    setSession(undefined);
    setUnfinished(unsaved);
  }

  function closeSettings() {
    setAreSettingsOpen(false);
    setSettingsClosedCount(settingsClosedCount + 1);
  }

  return (
    <>
      {/* A session needs the whole height of a phone, and has no settings to open. */}
      {session === undefined && <Header onOpenSettings={() => setAreSettingsOpen(true)} />}
      <main className={styles.main}>
        {session !== undefined && (
          <SessionPage
            initialState={session}
            hasSounds={settings.hasSounds}
            hasAnimations={settings.hasAnimations}
            onChangeSounds={(hasSounds) => changeSettings({ hasSounds })}
            onClose={closeSession}
          />
        )}
        {session === undefined && unfinished !== undefined && (
          <UnfinishedSession
            session={unfinished}
            onResume={() => openSession(unfinished)}
            onClose={() => setUnfinished(undefined)}
          />
        )}
        {session === undefined && unfinished === undefined && (
          <StartPage
            // A wrong number left in the plan is replaced by the value chosen in the settings.
            key={settingsClosedCount}
            selected={selected}
            settings={settings}
            onChangeSelection={changeSelection}
            onChangeSettings={changeSettings}
            onStart={(stages) => openSession(startSession(crypto.randomUUID(), stages, Date.now()))}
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
