import type { ComponentProps } from 'react';
import styles from './Button.module.css';

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'attention';
};

export function Button({ variant = 'secondary', ...buttonProps }: ButtonProps) {
  return <button type="button" {...buttonProps} className={`${styles.button} ${styles[variant]}`} />;
}
