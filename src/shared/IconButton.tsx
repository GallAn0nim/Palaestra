import type { ComponentProps } from 'react';
import { Icon, type IconName } from './Icon';
import styles from './IconButton.module.css';

type IconButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'children' | 'className' | 'title'> & {
  icon: IconName;
  label: string;
};

export function IconButton({ icon, label, ...buttonProps }: IconButtonProps) {
  return (
    <button type="button" {...buttonProps} className={styles.button} aria-label={label} title={label}>
      <Icon name={icon} />
    </button>
  );
}
