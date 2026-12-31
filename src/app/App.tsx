import { useState } from 'react';
import { SessionPage } from '@/session/SessionPage';
import { unlockSounds } from '@/session/sounds';
import type { Stage } from '@/session/types';
import { SettingsDialog } from '@/settings/SettingsDialog';
import { useSettings } from '@/settings/useSettings';
import { StartPage } from '@/training/StartPage';
import styles from './App.module.css';
import { Header } from './Header';

export function App() {
  const { settings, changeSettings, restoreDefaults } = useSettings();
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);
  const [sessionStages, setSessionStages] = useState<readonly Stage[]>();
  const isSessionActive = sessionStages !== undefined;

  function startSession(stages: readonly Stage[]) {
    if (settings.hasSounds) {
      void unlockSounds();
    }

    setSessionStages(stages);
  }

  return (
    <>
      <Header canOpenSettings={!isSessionActive} onOpenSettings={() => setAreSettingsOpen(true)} />
      <main className={styles.main}>
        {isSessionActive ? (
          <SessionPage
            stages={sessionStages}
            hasSounds={settings.hasSounds}
            onChangeSounds={(hasSounds) => changeSettings({ hasSounds })}
            onClose={() => setSessionStages(undefined)}
          />
        ) : (
          <StartPage settings={settings} onChangeSettings={changeSettings} onStart={startSession} />
        )}
      </main>
      {areSettingsOpen && (
        <SettingsDialog
          settings={settings}
          onChange={changeSettings}
          onRestoreDefaults={restoreDefaults}
          onClose={() => setAreSettingsOpen(false)}
        />
      )}
    </>
  );
}
