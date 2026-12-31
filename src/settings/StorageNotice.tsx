import { useState } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { isStorageAvailable } from '@/shared/storage';
import styles from './StorageNotice.module.css';

export function StorageNotice() {
  const { texts } = useLanguage();
  const [isAvailable] = useState(isStorageAvailable);

  if (isAvailable) {
    return null;
  }

  return <p className={styles.notice}>{texts.settings.notRemembered}</p>;
}
