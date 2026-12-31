import { type ReactNode, useId } from 'react';
import styles from './Panel.module.css';

type PanelProps = { title: string; children: ReactNode };

export function Panel({ title, children }: PanelProps) {
  const titleId = useId();

  return (
    <section className={styles.panel} aria-labelledby={titleId}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
    </section>
  );
}
