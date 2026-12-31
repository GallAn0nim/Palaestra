import { useState } from 'react';
import { SettingsDialog } from '@/settings/SettingsDialog';
import { useSettings } from '@/settings/useSettings';
import { StartPage } from '@/training/StartPage';
import styles from './App.module.css';
import { Header } from './Header';

export function App() {
  const { settings, changeSettings, restoreDefaults } = useSettings();
  const [areSettingsOpen, setAreSettingsOpen] = useState(false);

  return (
    <>
      <Header canOpenSettings onOpenSettings={() => setAreSettingsOpen(true)} />
      <main className={styles.main}>
        <StartPage settings={settings} onChangeSettings={changeSettings} onStart={() => {}} />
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
