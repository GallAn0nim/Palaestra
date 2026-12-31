import { areFeetPlanted } from '../geometry/checks';
import { buildCamera, mirrorAngle } from '../geometry/camera';
import { getPoseAt } from '../geometry/movement';
import { mirrorPose } from '../geometry/pose';
import { buildSkeleton, type Skeleton } from '../geometry/skeleton';
import type { Figure, View, ViewName } from '../poses/figure';
import { type DrawnBlock, drawEquipment } from './drawEquipment';
import { drawFigure, type FigureDrawing } from './drawFigure';
import { fitFrame, type Frame } from './fitFrame';

export type TrainedSide = 'left' | 'right';

type PreparedView = {
  name: ViewName;
  frame: Frame;
  equipment: readonly DrawnBlock[];
  draw: (moment: Skeleton) => FigureDrawing;
};

type PreparedFigure = {
  getMoment: (phase: number) => Skeleton;
  views: readonly [PreparedView, PreparedView];
};

/** Moments of the cycle that decide how large the picture must be. */
const FRAMED_PHASES = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];

/** Does the work that is the same for every moment of the movement. The left side is the mirror image of the right. */
export function prepareFigure(figure: Figure, side: TrainedSide): PreparedFigure {
  const sided = side === 'right' ? figure : mirrorFigure(figure);

  function getMoment(phase: number): Skeleton {
    const pose = getPoseAt(figure.movement, phase);

    return buildSkeleton(side === 'right' ? pose : mirrorPose(pose));
  }

  const framedMoments = FRAMED_PHASES.map(getMoment);

  function prepareView(view: View): PreparedView {
    const camera = buildCamera(view.angle);

    return {
      name: view.name,
      frame: fitFrame({ moments: framedMoments, camera, hasPlantedFeet: areFeetPlanted(figure.contacts) }),
      equipment: figure.equipment === undefined ? [] : drawEquipment(figure.equipment, side, camera),
      draw: (moment) => drawFigure({ skeleton: moment, figure, view, camera, trainedSide: side }),
    };
  }

  const [first, second] = sided.views;

  return { getMoment, views: [prepareView(first), prepareView(second)] };
}

function mirrorFigure(figure: Figure): Figure {
  const [first, second] = figure.views;

  return { ...figure, views: [mirrorView(first), mirrorView(second)] };
}

function mirrorView(view: View): View {
  const closer = Object.entries(view.closer ?? {}).map(([part, distance]) => [mirrorName(part), distance]);

  return { ...view, angle: mirrorAngle(view.angle), closer: Object.fromEntries(closer) };
}

function mirrorName(part: string): string {
  return part.startsWith('left') ? part.replace('left', 'right') : part.replace('right', 'left');
}
