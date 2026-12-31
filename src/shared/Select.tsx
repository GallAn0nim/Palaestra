import type { ComponentProps } from 'react';
import styles from './Select.module.css';

export function Select(selectProps: Omit<ComponentProps<'select'>, 'className'>) {
  return (
    <span className={styles.box}>
      <select {...selectProps} className={styles.select} />
    </span>
  );
}
