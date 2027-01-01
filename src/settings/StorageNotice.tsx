import { useState } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { isStorageAvailable } from '@/shared/storage';
import styles from './StorageNotice.module.css';

type StorageNoticeProps = {
  /** A full storage refuses real data, although it still accepts the short text of the check. */
  wasRefused?: boolean;
};

export function StorageNotice({ wasRefused = false }: StorageNoticeProps) {
  const { texts } = useLanguage();
  const [isAvailable] = useState(isStorageAvailable);

  if (isAvailable && !wasRefused) {
    return null;
  }

  return <p className={styles.notice}>{texts.settings.notRemembered}</p>;
}
