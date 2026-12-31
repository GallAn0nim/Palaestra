import { type ChangeEvent, useEffect, useRef, useState } from 'react';
import { isStorageProtected } from '@/history/protectStorage';
import { useWorkouts } from '@/history/useWorkouts';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { createBackupFile, importBackup, type ImportResult } from './backupFile';
import styles from './BackupSection.module.css';
import { saveFile } from './saveFile';
import { canShareFile, shareFile } from './shareFile';

type Activity = { state: 'none' } | { state: 'importing' } | { state: 'shareFailed' } | ImportResult;

export function BackupSection() {
  const { texts } = useLanguage();
  const history = useWorkouts();
  const isProtected = useStorageProtection();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activity, setActivity] = useState<Activity>({ state: 'none' });
  const workouts = history.state === 'ready' ? history.workouts : [];
  const [canShare] = useState(canShareBackups);
  const isImporting = activity.state === 'importing';
  const cannotExport = workouts.length === 0 || isImporting;

  function saveBackup() {
    setActivity({ state: 'none' });
    saveFile(createBackupFile(workouts, new Date()));
  }

  async function shareBackup() {
    setActivity({ state: 'none' });

    if ((await shareFile(createBackupFile(workouts, new Date()))) === 'failed') {
      setActivity({ state: 'shareFailed' });
    }
  }

  async function importChosenFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];

    if (file === undefined) {
      return;
    }

    setActivity({ state: 'importing' });
    setActivity(await importBackup(file));
    // Without this, choosing the same file again would not be reported.
    input.value = '';
  }

  return (
    <section className={styles.section} aria-labelledby="backup-title">
      <h3 id="backup-title" className={styles.title}>
        {texts.backup.title}
      </h3>
      <p className={styles.text}>
        {texts.backup.location} {texts.backup.howTo}
      </p>
      {isProtected !== undefined && (
        <p className={styles.text}>{isProtected ? texts.backup.protected : texts.backup.notProtected}</p>
      )}
      <div className={styles.actions}>
        <Button disabled={cannotExport} onClick={saveBackup}>
          {texts.backup.save}
        </Button>
        {canShare && (
          <Button disabled={cannotExport} onClick={() => void shareBackup()}>
            {texts.backup.share}
          </Button>
        )}
        <Button disabled={isImporting} onClick={() => fileInputRef.current?.click()}>
          {isImporting ? texts.backup.importing : texts.backup.import}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          aria-label={texts.backup.chooseFile}
          hidden
          onChange={(event) => void importChosenFile(event)}
        />
      </div>
      {history.state === 'ready' && workouts.length === 0 && <p className={styles.text}>{texts.backup.empty}</p>}
      {history.state === 'failed' && <p className={styles.problem}>{texts.backup.unreadable}</p>}
      <div aria-live="polite">
        {activity.state === 'imported' && (
          <p className={styles.success}>{texts.backup.imported(activity.addedCount, activity.existingCount)}</p>
        )}
        {activity.state === 'refused' && <p className={styles.problem}>{texts.backup.refusals[activity.reason]}</p>}
        {activity.state === 'shareFailed' && <p className={styles.problem}>{texts.backup.shareFailed}</p>}
      </div>
    </section>
  );
}

function canShareBackups(): boolean {
  return canShareFile(createBackupFile([], new Date()));
}

/** Returns undefined until the browser answers. */
function useStorageProtection(): boolean | undefined {
  const [isProtected, setIsProtected] = useState<boolean>();

  useEffect(() => {
    async function check() {
      setIsProtected(await isStorageProtected());
    }

    void check();
  }, []);

  return isProtected;
}
