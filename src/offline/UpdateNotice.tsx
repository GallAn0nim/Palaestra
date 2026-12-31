import { useId, useSyncExternalStore } from 'react';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { hasNewVersion, subscribeToNewVersion, switchToNewVersion } from './registerOffline';
import styles from './UpdateNotice.module.css';

export function UpdateNotice() {
  const { texts } = useLanguage();
  const messageId = useId();

  if (!useSyncExternalStore(subscribeToNewVersion, hasNewVersion)) {
    return null;
  }

  return (
    <div className={styles.notice}>
      <output id={messageId} className={styles.text}>
        {texts.update.ready}
      </output>
      <Button aria-describedby={messageId} onClick={switchToNewVersion}>
        {texts.update.load}
      </Button>
    </div>
  );
}
