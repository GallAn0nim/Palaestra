import { useLanguage } from '@/i18n/useLanguage';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import styles from './Header.module.css';
import { type Page, PAGE_HASHES } from './pages';

const PAGES: readonly Page[] = ['training', 'statistics'];

type HeaderProps = {
  /** Undefined while an unfinished workout waits for a decision, so there is nowhere to go. */
  page: Page | undefined;
  onOpenSettings: () => void;
};

export function Header({ page, onOpenSettings }: HeaderProps) {
  const { texts } = useLanguage();
  const logo = (
    <>
      <span className={styles.mark}>
        <Icon name="logo" />
      </span>
      <span className={styles.name}>
        Palaestra
        <span className={styles.tagline}>{texts.header.tagline}</span>
      </span>
    </>
  );

  return (
    <header className={styles.header}>
      <div className={styles.content}>
        {page === undefined ? (
          <span className={styles.logo}>{logo}</span>
        ) : (
          <a className={styles.logo} href={PAGE_HASHES.training} aria-label={texts.header.home}>
            {logo}
          </a>
        )}
        {page !== undefined && (
          <nav className={styles.navigation} aria-label={texts.header.navigation}>
            {PAGES.map((linkedPage) => (
              <a
                key={linkedPage}
                className={styles.link}
                href={PAGE_HASHES[linkedPage]}
                aria-current={linkedPage === page ? 'page' : undefined}
              >
                {texts.header.pages[linkedPage]}
              </a>
            ))}
          </nav>
        )}
        <IconButton icon="settings" label={texts.header.openSettings} onClick={onOpenSettings} />
      </div>
    </header>
  );
}
