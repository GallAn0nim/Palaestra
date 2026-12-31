import { formatDay } from '@/i18n/formatting';
import { useLanguage } from '@/i18n/useLanguage';
import type { ProgressPoint } from './progress';
import styles from './ProgressChart.module.css';

const WIDTH = 320;
const HEIGHT = 120;
const MARGIN = 8;
const DOT_RADIUS = 4;

/** With more points than this, the dots would hide the line. */
const DOTS_MAX = 30;

type ProgressChartProps = {
  name: string;
  /** At least two, from the oldest. */
  points: readonly ProgressPoint[];
  formatValue: (value: number) => string;
};

/** The points stand at equal distances, one for each workout. */
export function ProgressChart({ name, points, formatValue }: ProgressChartProps) {
  const { language, texts } = useLanguage();
  const first = points[0];
  const last = points.at(-1);

  if (first === undefined || last === undefined) {
    return null;
  }

  const values = points.map(({ value }) => value);
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const firstDate = formatDay(first.date, language);
  const lastDate = formatDay(last.date, language);
  const places = points.map(({ workoutId, value }, index) => ({
    workoutId,
    x: placeBetween(MARGIN, WIDTH - MARGIN, index / (points.length - 1)),
    y: placeBetween(HEIGHT - MARGIN, MARGIN, highest === lowest ? 0.5 : (value - lowest) / (highest - lowest)),
  }));

  return (
    <>
      <figure className={styles.figure}>
        <div className={styles.values}>
          <span>{formatValue(highest)}</span>
          {lowest !== highest && <span>{formatValue(lowest)}</span>}
        </div>
        <svg
          className={styles.chart}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={texts.progress.chart(name, firstDate, lastDate)}
        >
          <path className={styles.edge} d={`M0 ${MARGIN}H${WIDTH}M0 ${HEIGHT - MARGIN}H${WIDTH}`} />
          <polyline className={styles.line} points={places.map(({ x, y }) => `${x},${y}`).join(' ')} />
          {places.length <= DOTS_MAX &&
            places.map(({ workoutId, x, y }) => (
              <circle key={workoutId} className={styles.dot} cx={x} cy={y} r={DOT_RADIUS} />
            ))}
        </svg>
        <figcaption className={styles.dates}>
          <span>{firstDate}</span>
          <span>{lastDate}</span>
        </figcaption>
      </figure>
      <details>
        <summary className={styles.summary}>{texts.progress.showValues}</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{texts.progress.day}</th>
              <th scope="col">{texts.progress.value}</th>
            </tr>
          </thead>
          <tbody>
            {points.map(({ workoutId, date, value }) => (
              <tr key={workoutId}>
                <td>{formatDay(date, language)}</td>
                <td>{formatValue(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function placeBetween(start: number, end: number, share: number): number {
  return start + (end - start) * share;
}
