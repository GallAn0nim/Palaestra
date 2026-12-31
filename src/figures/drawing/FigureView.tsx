import { type CSSProperties, type RefObject, useId } from 'react';
import type { DrawnBlock } from './drawEquipment';
import type { FigureDrawing, Tone } from './drawFigure';
import styles from './FigureView.module.css';
import type { Frame } from './fitFrame';

type FigureViewProps = {
  drawing: FigureDrawing;
  equipment: readonly DrawnBlock[];
  frame: Frame;
  label: string;
  /** Lets `paintFigure` change the picture without rendering it again. */
  svgRef?: RefObject<SVGSVGElement | null>;
};

const TONE_STYLES: Record<Tone, string | undefined> = {
  skin: styles.skin,
  shirt: styles.shirt,
  shorts: styles.shorts,
  shoe: styles.shoe,
  sole: styles.sole,
  hair: styles.hair,
  line: styles.line,
  light: styles.light,
  muscle: styles.muscle,
};

export function FigureView({ drawing, equipment, frame, label, svgRef }: FigureViewProps) {
  const id = useId();
  const parts = drawing.parts.toSorted((a, b) => a.depth - b.depth);
  const filters: Partial<Record<Tone, string>> = { light: `url(#${id}-light)`, muscle: `url(#${id}-muscle)` };

  return (
    <svg
      ref={svgRef}
      className={styles.view}
      viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
      role="img"
      aria-label={label}
    >
      <defs>
        <filter id={`${id}-shadow`}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`${id}-light`}>
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <filter id={`${id}-muscle`}>
          <feGaussianBlur stdDeviation="0.6" />
        </filter>
        {parts.map(({ name, outline }) => (
          <clipPath key={name} id={`${id}-${name}`}>
            <path data-path={name} d={outline} />
          </clipPath>
        ))}
      </defs>
      <path className={styles.shadow} data-path="shadow" d={drawing.shadow} filter={`url(#${id}-shadow)`} />
      {equipment.map(({ name, outline, top }) => (
        <g key={name}>
          <path className={styles.equipment} d={outline} />
          <path className={styles.equipmentTop} d={top} />
        </g>
      ))}
      <g data-parts="">
        {parts.map(({ name, shade, outline, joints, fills, details }) => (
          <g key={name} data-part={name} style={{ '--shade': shade } as CSSProperties}>
            <path className={styles.outline} data-path={name} d={outline} />
            {joints.map((joint) => (
              <path
                key={joint.clippedTo}
                className={TONE_STYLES[joint.tone]}
                data-path={`${name} joint ${joint.clippedTo}`}
                d={joint.path}
                clipPath={`url(#${id}-${joint.clippedTo})`}
              />
            ))}
            {fills.map((fill) => (
              <path
                key={fill.name}
                className={TONE_STYLES[fill.tone]}
                data-path={`${name} ${fill.name}`}
                d={fill.path}
              />
            ))}
            <g clipPath={`url(#${id}-${name})`}>
              {details.map((detail) => (
                <path
                  key={detail.name}
                  className={TONE_STYLES[detail.tone]}
                  data-path={`${name} ${detail.name}`}
                  d={detail.path}
                  filter={filters[detail.tone]}
                />
              ))}
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
