import { type ChangeEvent, useRef } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { importBackup, type ImportResult } from './backupFile';

export type ImportProgress = { state: 'importing' } | ImportResult;

type ImportButtonProps = {
  isImporting: boolean;
  onProgress: (progress: ImportProgress) => void;
};

export function ImportButton({ isImporting, onProgress }: ImportButtonProps) {
  const { texts } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function importChosenFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];

    if (file === undefined) {
      return;
    }

    onProgress({ state: 'importing' });
    onProgress(await importBackup(file));
    // Without this, choosing the same file again would not be reported.
    input.value = '';
  }

  return (
    <>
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
    </>
  );
}
