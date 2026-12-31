import { cross, dot, type Vector } from './vector';

/** Degrees. Turn 0 looks at the figure's right side, 90 at its face, -90 at its back. Rise 90 looks from above. */
export type ViewAngle = { turn: number; rise: number };

export type Camera = { right: Vector; down: Vector; towards: Vector };

export type ScreenPoint = readonly [x: number, y: number];

export function buildCamera({ turn, rise }: ViewAngle): Camera {
  const turnAngle = (turn * Math.PI) / 180;
  const riseAngle = (rise * Math.PI) / 180;
  const towards: Vector = [
    Math.sin(turnAngle) * Math.cos(riseAngle),
    Math.sin(riseAngle),
    Math.cos(turnAngle) * Math.cos(riseAngle),
  ];
  const right: Vector = [Math.cos(turnAngle), 0, -Math.sin(turnAngle)];

  return { right, down: cross(right, towards), towards };
}

/** The angle from which a mirrored figure looks like the mirror image of the original. */
export function mirrorAngle({ turn, rise }: ViewAngle): ViewAngle {
  return { turn: 180 - turn, rise };
}

export function project(point: Vector, camera: Camera): ScreenPoint {
  return [dot(point, camera.right), dot(point, camera.down)];
}

/** Larger is closer to the viewer. */
export function getDepth(point: Vector, camera: Camera): number {
  return dot(point, camera.towards);
}
