import { type Camera, project } from '../geometry/camera';
import { getOuterPoints } from '../geometry/checks';
import type { Skeleton } from '../geometry/skeleton';

export type Frame = { x: number; y: number; width: number; height: number };

/** Width to height of every illustration, so that pictures side by side have the same size. */
const FRAME_RATIO = 1.2;
const MARGIN = 9;

type FramedFigure = { moments: readonly Skeleton[]; camera: Camera; hasPlantedFeet: boolean };

/** The smallest picture that holds the figure in all these moments, so it neither jumps nor leaves the picture. */
export function fitFrame({ moments, camera, hasPlantedFeet }: FramedFigure): Frame {
  const circles = moments
    .flatMap((moment) => getOuterPoints(moment, hasPlantedFeet))
    .map(({ point, radius }) => ({ center: project(point, camera), radius: radius + MARGIN }));
  const left = Math.min(...circles.map(({ center, radius }) => center[0] - radius));
  const right = Math.max(...circles.map(({ center, radius }) => center[0] + radius));
  const top = Math.min(...circles.map(({ center, radius }) => center[1] - radius));
  const bottom = Math.max(...circles.map(({ center, radius }) => center[1] + radius));

  const width = Math.max(right - left, (bottom - top) * FRAME_RATIO);
  const height = width / FRAME_RATIO;

  return { x: (left + right - width) / 2, y: (top + bottom - height) / 2, width, height };
}
