import { useLanguage } from '@/i18n/useLanguage';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import styles from './Header.module.css';

type HeaderProps = {
  canOpenSettings: boolean;
  onOpenSettings: () => void;
};

export function Header({ canOpenSettings, onOpenSettings }: HeaderProps) {
  const { texts } = useLanguage();

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        <span className={styles.mark}>
          <Icon name="logo" />
        </span>
        <span className={styles.name}>
          Palaestra
          <span className={styles.tagline}>{texts.header.tagline}</span>
        </span>
        {canOpenSettings && <IconButton icon="settings" label={texts.header.openSettings} onClick={onOpenSettings} />}
      </div>
    </header>
  );
}
