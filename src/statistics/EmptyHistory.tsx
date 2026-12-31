import { useState } from 'react';
import { ImportButton, type ImportProgress } from '@/backup/ImportButton';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './EmptyHistory.module.css';

export function EmptyHistory({ onAdd }: { onAdd: () => void }) {
  const { texts } = useLanguage();
  const [importProgress, setImportProgress] = useState<ImportProgress>();

  return (
    <div className={styles.empty}>
      <p className={styles.message}>{texts.statistics.empty}</p>
      <div className={styles.actions}>
        <a className={styles.training} href="#/">
          {texts.statistics.startTraining}
        </a>
        <Button onClick={onAdd}>{texts.manual.open}</Button>
        <ImportButton isImporting={importProgress?.state === 'importing'} onProgress={setImportProgress} />
      </div>
      {importProgress?.state === 'refused' && (
        <p className={styles.problem} role="alert">
          {texts.backup.refusals[importProgress.reason]}
        </p>
      )}
    </div>
  );
}
