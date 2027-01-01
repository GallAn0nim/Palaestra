import type { ReactNode } from 'react';
import { Icon } from '@/shared/Icon';
import styles from './ChoiceButton.module.css';

type ChoiceButtonProps = {
  isChosen: boolean;
  onClick: () => void;
  children: ReactNode;
};

/** Switches a preset or a routine on and off. */
export function ChoiceButton({ isChosen, onClick, children }: ChoiceButtonProps) {
  return (
    <button type="button" className={styles.button} aria-pressed={isChosen} onClick={onClick}>
      <span className={styles.check}>
        <Icon name="check" />
      </span>
      <span className={styles.label}>{children}</span>
    </button>
  );
}
