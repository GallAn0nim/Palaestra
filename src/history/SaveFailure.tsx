import { createBackupFile } from '@/backup/backupFile';
import { saveFile } from '@/backup/saveFile';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './SaveFailure.module.css';
import type { Workout } from './workout';

type SaveFailureProps = {
  workout: Workout;
  onRetry: () => void;
};

export function SaveFailure({ workout, onRetry }: SaveFailureProps) {
  const { texts } = useLanguage();

  return (
    <div className={styles.failure} role="alert">
      <p className={styles.message}>{texts.saveFailure.message}</p>
      <div className={styles.actions}>
        <Button onClick={onRetry}>{texts.saveFailure.retry}</Button>
        <Button onClick={() => saveFile(createBackupFile([workout], [], new Date()))}>
          {texts.saveFailure.saveToFile}
        </Button>
      </div>
    </div>
  );
}
