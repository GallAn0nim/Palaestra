import { useEffect, useState } from 'react';
import { isStorageProtected } from '@/history/protectStorage';
import { useWorkouts } from '@/history/useWorkouts';
import { useLanguage } from '@/i18n/useLanguage';
import { useRoutines } from '@/routines/useRoutines';
import { Button } from '@/shared/Button';
import { createBackupFile } from './backupFile';
import styles from './BackupSection.module.css';
import { ImportButton, type ImportProgress } from './ImportButton';
import { saveFile } from './saveFile';
import { canShareFile, shareFile } from './shareFile';

type Activity = { state: 'none' } | { state: 'shareFailed' } | ImportProgress;

export function BackupSection() {
  const { texts } = useLanguage();
  const history = useWorkouts();
  const routines = useRoutines();
  const isProtected = useStorageProtection();
  const [activity, setActivity] = useState<Activity>({ state: 'none' });
  const workouts = history.state === 'ready' ? history.workouts : [];
  const [canShare] = useState(canShareBackups);
  const isImporting = activity.state === 'importing';
  const isEmpty = workouts.length === 0 && routines.length === 0;
  // Without the history, a backup would look complete and miss all workouts.
  const cannotExport = history.state !== 'ready' || isEmpty || isImporting;

  function saveBackup() {
    setActivity({ state: 'none' });
    saveFile(createBackupFile(workouts, routines, new Date()));
  }

  async function shareBackup() {
    setActivity({ state: 'none' });

    if ((await shareFile(createBackupFile(workouts, routines, new Date()))) === 'failed') {
      setActivity({ state: 'shareFailed' });
    }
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
        <ImportButton isImporting={isImporting} onProgress={setActivity} />
      </div>
      {history.state === 'ready' && isEmpty && <p className={styles.text}>{texts.backup.empty}</p>}
      {history.state === 'failed' && <p className={styles.problem}>{texts.backup.unreadable}</p>}
      <div aria-live="polite">
        {activity.state === 'imported' && (
          <p className={styles.success}>{texts.backup.imported(activity.workouts, activity.routines)}</p>
        )}
        {activity.state === 'refused' && <p className={styles.problem}>{texts.backup.refusals[activity.reason]}</p>}
        {activity.state === 'shareFailed' && <p className={styles.problem}>{texts.backup.shareFailed}</p>}
      </div>
    </section>
  );
}

function canShareBackups(): boolean {
  return canShareFile(createBackupFile([], [], new Date()));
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
