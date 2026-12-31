import type { ReactNode } from 'react';
import styles from './ExerciseRow.module.css';

type ExerciseRowProps = {
  name: string;
  count: string | undefined;
  value: string | undefined;
  children?: ReactNode;
};

export function ExerciseRow({ name, count, value, children }: ExerciseRowProps) {
  return (
    <li className={styles.exercise}>
      <span className={styles.name}>{name}</span>
      <span className={styles.results}>
        {count !== undefined && <span>{count}</span>}
        {value !== undefined && <span className={styles.values}>{value}</span>}
        {children}
      </span>
    </li>
  );
}
