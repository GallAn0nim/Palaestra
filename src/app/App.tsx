import { useState } from 'react';
import { SessionPage } from '@/session/SessionPage';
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
  const [sessionStages, setSessionStages] = useState<readonly Stage[]>();
  const isSessionActive = sessionStages !== undefined;

  function startSession(stages: readonly Stage[]) {
    if (settings.hasSounds) {
      void unlockSounds();
    }

    setSessionStages(stages);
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
            stages={sessionStages}
            hasSounds={settings.hasSounds}
            hasAnimations={settings.hasAnimations}
            onChangeSounds={(hasSounds) => changeSettings({ hasSounds })}
            onClose={() => setSessionStages(undefined)}
          />
        ) : (
          <StartPage
            // A wrong number left in the plan is replaced by the value chosen in the settings.
            key={settingsClosedCount}
            selected={selected}
            settings={settings}
            onChangeSelection={changeSelection}
            onChangeSettings={changeSettings}
            onStart={startSession}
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
