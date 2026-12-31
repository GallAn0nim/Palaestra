import type { ReactNode } from 'react';
import type { Group } from '@/exercises/exercises';
import styles from './GroupMark.module.css';

const SHAPES: Record<Group, ReactNode> = {
  strength: <rect x="1" y="1" width="8" height="8" rx="1" />,
  mobility: <circle cx="5" cy="5" r="4.5" />,
  cardio: <path d="M5 .5 9.7 9.3H.3z" />,
};

/** The shape and colour of a group. Its name must stand next to it or in a label. */
export function GroupMark({ group }: { group: Group }) {
  return (
    <svg className={`${styles.mark} ${styles[group]}`} viewBox="0 0 10 10" aria-hidden="true">
      {SHAPES[group]}
    </svg>
  );
}
