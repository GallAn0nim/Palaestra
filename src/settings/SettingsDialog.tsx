import { useState } from 'react';
import { BackupSection } from '@/backup/BackupSection';
import { useLanguage } from '@/i18n/useLanguage';
import { InstallSection } from '@/offline/InstallSection';
import { Button } from '@/shared/Button';
import { Dialog } from '@/shared/Dialog';
import { Switch } from '@/shared/Switch';
import { DurationField } from './DurationField';
import { LanguageChoice } from './LanguageChoice';
import type { Settings, SettingsChoices } from './settings';
import styles from './SettingsDialog.module.css';
import { StorageNotice } from './StorageNotice';

type SettingsDialogProps = {
  settings: Settings;
  onChange: (changes: SettingsChoices) => void;
  onRestoreDefaults: () => void;
  onClose: () => void;
};

export function SettingsDialog({ settings, onChange, onRestoreDefaults, onClose }: SettingsDialogProps) {
  const { texts } = useLanguage();
  const [restoreCount, setRestoreCount] = useState(0);

  function restoreDefaults() {
    onRestoreDefaults();
    setRestoreCount(restoreCount + 1);
  }

  return (
    <Dialog
      title={texts.settings.title}
      closeLabel={texts.settings.close}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={restoreDefaults}>
            {texts.settings.restoreDefaults}
          </Button>
          <Button variant="primary" onClick={onClose}>
            {texts.settings.done}
          </Button>
        </>
      }
    >
      <StorageNotice />
      {/* The key empties fields that still hold a wrong number when the defaults are restored. */}
      <div key={restoreCount} className={styles.fields}>
        <DurationField
          name="strengthRestSeconds"
          value={settings.strengthRestSeconds}
          onChange={(strengthRestSeconds) => onChange({ strengthRestSeconds })}
        />
        <DurationField
          name="transitionSeconds"
          value={settings.transitionSeconds}
          onChange={(transitionSeconds) => onChange({ transitionSeconds })}
        />
        <DurationField
          name="preparationSeconds"
          value={settings.preparationSeconds}
          onChange={(preparationSeconds) => onChange({ preparationSeconds })}
        />
        <DurationField
          name="runMinutes"
          value={settings.runMinutes}
          onChange={(runMinutes) => onChange({ runMinutes })}
        />
        <DurationField
          name="walkMinutes"
          value={settings.walkMinutes}
          onChange={(walkMinutes) => onChange({ walkMinutes })}
        />
        <Switch
          label={texts.settings.sounds}
          isOn={settings.hasSounds}
          onChange={(hasSounds) => onChange({ hasSounds })}
        />
        <Switch
          label={texts.settings.animations}
          isOn={settings.hasAnimations}
          onChange={(hasAnimations) => onChange({ hasAnimations })}
        />
        <Switch
          label={texts.settings.weeklyTargets}
          isOn={settings.hasWeeklyTargets}
          onChange={(hasWeeklyTargets) => onChange({ hasWeeklyTargets })}
        />
      </div>
      <LanguageChoice />
      <p className={styles.hint}>{texts.settings.hint}</p>
      <InstallSection />
      <BackupSection />
    </Dialog>
  );
}
