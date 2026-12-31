import { FigureView } from '../drawing/FigureView';
import { prepareFigure } from '../drawing/prepareFigure';
import { FIGURES } from '../poses';
import type { Figure } from '../poses/figure';
import styles from './Gallery.module.css';

const MOVEMENT_MOMENTS = [
  { name: 'start', phase: 0 },
  { name: 'middle', phase: 0.25 },
  { name: 'end', phase: 0.5 },
];
const HOLD_MOMENTS = [{ name: 'hold', phase: 0 }];

/** Opened only in development, at `src/figures/gallery/`. `?only=push,squat` shows chosen exercises. */
export function Gallery() {
  const only = new URLSearchParams(location.search).get('only')?.split(',');
  const figures = Object.entries(FIGURES).filter(([id]) => only === undefined || only.includes(id));

  return (
    <main className={styles.gallery}>
      {figures.map(([id, figure]) => (
        <section key={id}>
          <h2 className={styles.title}>{id}</h2>
          <GalleryRow id={id} figure={figure} />
        </section>
      ))}
    </main>
  );
}

function GalleryRow({ id, figure }: { id: string; figure: Figure }) {
  const { getMoment, views } = prepareFigure(figure, 'right');
  const moments = figure.movement.keyPoses.length > 1 ? MOVEMENT_MOMENTS : HOLD_MOMENTS;

  return (
    <div className={styles.row}>
      {moments.flatMap(({ name, phase }) =>
        views.map((view) => (
          <figure key={`${name} ${view.name}`} className={styles.item}>
            <FigureView
              drawing={view.draw(getMoment(phase))}
              equipment={view.equipment}
              frame={view.frame}
              label={`${id} ${view.name} ${name}`}
            />
            <figcaption className={styles.caption}>
              {view.name}, {name}
            </figcaption>
          </figure>
        )),
      )}
    </div>
  );
}
