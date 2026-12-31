import type { ScreenPoint } from '../geometry/camera';

/** Circles joined by their common tangents, which gives a limb its changing thickness. */
export type ScreenCircle = { center: ScreenPoint; radius: number };

const PATH_DECIMALS = 1;

export function drawChain(circles: readonly ScreenCircle[]): string {
  return circles
    .slice(1)
    .map((circle, index) => drawCapsule(circles[index] ?? circle, circle))
    .join('');
}

/** Every outline runs in the same direction, so overlapping outlines of one path never cut holes in each other. */
function drawCapsule(start: ScreenCircle, end: ScreenCircle): string {
  const across = end.center[0] - start.center[0];
  const down = end.center[1] - start.center[1];
  const distance = Math.hypot(across, down);

  if (distance <= Math.abs(start.radius - end.radius)) {
    return drawCircle(start.radius > end.radius ? start : end);
  }

  const direction = Math.atan2(down, across);
  const tangent = Math.acos((start.radius - end.radius) / distance);
  const isStartLarger = tangent < Math.PI / 2;

  return [
    `M${format(getPointOnCircle(start, direction + tangent))}`,
    drawArc(start.radius, isStartLarger, getPointOnCircle(start, direction - tangent)),
    `L${format(getPointOnCircle(end, direction - tangent))}`,
    drawArc(end.radius, !isStartLarger, getPointOnCircle(end, direction + tangent)),
    'Z',
  ].join('');
}

export function drawCircle(circle: ScreenCircle): string {
  const start = getPointOnCircle(circle, 0);
  const opposite = getPointOnCircle(circle, Math.PI);

  return `M${format(start)}${drawArc(circle.radius, false, opposite)}${drawArc(circle.radius, false, start)}Z`;
}

function drawArc(radius: number, isLarge: boolean, end: ScreenPoint): string {
  return `A${radius.toFixed(PATH_DECIMALS)} ${radius.toFixed(PATH_DECIMALS)} 0 ${isLarge ? 1 : 0} 1 ${format(end)}`;
}

function getPointOnCircle({ center, radius }: ScreenCircle, angle: number): ScreenPoint {
  return [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)];
}

export function drawPolygon(points: readonly ScreenPoint[]): string {
  return points.length === 0 ? '' : `M${points.map(format).join('L')}Z`;
}

/** A closed curve that rounds every corner of the polygon. */
export function drawSmoothPolygon(points: readonly ScreenPoint[]): string {
  const last = points.at(-1);

  if (last === undefined) {
    return '';
  }

  const curves = points.map((point, index) => {
    const next = points[(index + 1) % points.length] ?? point;

    return `Q${format(point)} ${format(getMiddle(point, next))}`;
  });

  return `M${format(getMiddle(last, points[0] ?? last))}${curves.join('')}Z`;
}

function getMiddle(a: ScreenPoint, b: ScreenPoint): ScreenPoint {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
}

/** The solid shape between neighbouring cross-sections. */
export function drawSolid(sections: readonly (readonly ScreenPoint[])[]): string {
  return sections
    .slice(1)
    .map((section, index) => drawPolygon(getConvexHull([...(sections[index] ?? []), ...section])))
    .join('');
}

export function getConvexHull(points: readonly ScreenPoint[]): ScreenPoint[] {
  const sorted = points.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);

  return [...getHalfHull(sorted), ...getHalfHull(sorted.toReversed())];
}

function getHalfHull(sorted: readonly ScreenPoint[]): ScreenPoint[] {
  const hull: ScreenPoint[] = [];

  for (const point of sorted) {
    while (turnsBack(hull.at(-2), hull.at(-1), point)) {
      hull.pop();
    }

    hull.push(point);
  }

  return hull.slice(0, -1);
}

function turnsBack(first: ScreenPoint | undefined, second: ScreenPoint | undefined, third: ScreenPoint): boolean {
  if (first === undefined || second === undefined) {
    return false;
  }

  return (second[0] - first[0]) * (third[1] - first[1]) - (second[1] - first[1]) * (third[0] - first[0]) <= 0;
}

function format([x, y]: ScreenPoint): string {
  return `${x.toFixed(PATH_DECIMALS)} ${y.toFixed(PATH_DECIMALS)}`;
}
