import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import styles from './SaveFailure.module.css';

type SaveFailureProps = {
  onRetry: () => void;
};

export function SaveFailure({ onRetry }: SaveFailureProps) {
  const { texts } = useLanguage();

  return (
    <div className={styles.failure} role="alert">
      <p className={styles.message}>{texts.saveFailure.message}</p>
      <div className={styles.actions}>
        <Button onClick={onRetry}>{texts.saveFailure.retry}</Button>
      </div>
    </div>
  );
}
