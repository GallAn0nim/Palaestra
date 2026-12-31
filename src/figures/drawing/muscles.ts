import { type Camera, project, type ScreenPoint } from '../geometry/camera';
import type { AreaName } from '../poses/figure';
import { drawSmoothPolygon } from './shapes';
import { getFacingAngle, getSurfacePoint, type Surface } from './surface';

export type MuscleSurface = 'trunk' | 'upperArm' | 'forearm' | 'thigh' | 'shin';

/** Edges of a muscle at one position along the body. Degrees go from the front of the body outwards. */
type MuscleRow = readonly [position: number, from: number, to: number];

type Muscle = { surface: MuscleSurface; rows: readonly MuscleRow[] };

const ROWS_BETWEEN_POINTS = 4;
const VISIBLE_ANGLE = 90;
const FULL_TURN = 360;

const CHEST: Muscle = {
  surface: 'trunk',
  rows: [
    [27, 16, 48],
    [30, 6, 62],
    [35, 4, 72],
    [39, 7, 74],
    [42, 24, 66],
  ],
};

const ABDOMEN: Muscle = {
  surface: 'trunk',
  rows: [
    [-4, 2, 8],
    [2, 2, 22],
    [10, 2, 28],
    [19, 2, 31],
    [25, 2, 28],
    [27, 4, 18],
  ],
};

const BACK: Muscle = {
  surface: 'trunk',
  rows: [
    [7, 162, 172],
    [14, 135, 175],
    [22, 112, 174],
    [30, 98, 170],
    [36, 102, 155],
    [40, 112, 132],
  ],
};

const UPPER_BACK: Muscle = {
  surface: 'trunk',
  rows: [
    [20, 172, 178],
    [28, 156, 178],
    [36, 132, 178],
    [42, 122, 178],
    [47, 140, 178],
  ],
};

const SPINE: Muscle = {
  surface: 'trunk',
  rows: [
    [-3, 172, 180],
    [6, 163, 180],
    [25, 160, 180],
    [40, 162, 180],
    [48, 170, 180],
  ],
};

const BUTTOCK: Muscle = {
  surface: 'trunk',
  rows: [
    [-10, 140, 172],
    [-6, 118, 176],
    [0, 105, 177],
    [5, 120, 174],
    [8, 145, 165],
  ],
};

const BUTTOCK_ON_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [-0.16, 100, 230],
    [0, 92, 236],
    [0.16, 104, 226],
    [0.3, 150, 196],
  ],
};

const OUTER_HIP: Muscle = {
  surface: 'trunk',
  rows: [
    [-8, 70, 130],
    [0, 55, 140],
    [8, 60, 140],
    [14, 85, 120],
  ],
};

const OUTER_HIP_ON_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [-0.2, -70, 135],
    [0, -50, 130],
    [0.16, 0, 115],
    [0.3, 50, 90],
  ],
};

const FRONT_HIP: Muscle = {
  surface: 'trunk',
  rows: [
    [-8, 12, 50],
    [0, 16, 56],
    [6, 28, 50],
  ],
};

const FRONT_HIP_ON_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [-0.1, -40, 45],
    [0.08, -36, 42],
    [0.2, -10, 14],
  ],
};

const FRONT_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [0.14, -8, 18],
    [0.3, -45, 56],
    [0.55, -56, 64],
    [0.75, -54, 56],
    [0.89, -26, 26],
  ],
};

const BACK_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [0.14, 170, 190],
    [0.3, 138, 222],
    [0.6, 134, 226],
    [0.8, 146, 214],
    [0.93, 166, 194],
  ],
};

const INNER_THIGH: Muscle = {
  surface: 'thigh',
  rows: [
    [0.04, -112, -70],
    [0.25, -128, -50],
    [0.5, -122, -56],
    [0.78, -100, -80],
  ],
};

const CALF: Muscle = {
  surface: 'shin',
  rows: [
    [0.04, 168, 192],
    [0.15, 128, 232],
    [0.3, 120, 240],
    [0.45, 136, 224],
    [0.62, 168, 192],
  ],
};

const ANKLE: Muscle = {
  surface: 'shin',
  rows: [
    [0.7, 0, FULL_TURN],
    [1, 0, FULL_TURN],
  ],
};

const TRICEPS: Muscle = {
  surface: 'upperArm',
  rows: [
    [0.14, 164, 196],
    [0.32, 122, 238],
    [0.58, 124, 236],
    [0.8, 150, 210],
    [0.92, 172, 188],
  ],
};

const BICEPS: Muscle = {
  surface: 'upperArm',
  rows: [
    [0.2, -10, 10],
    [0.4, -52, 52],
    [0.62, -54, 54],
    [0.82, -28, 28],
    [0.92, -8, 8],
  ],
};

const FRONT_SHOULDER: Muscle = {
  surface: 'upperArm',
  rows: [
    [-0.12, -20, 70],
    [0.05, -50, 86],
    [0.2, -34, 76],
    [0.34, 4, 60],
    [0.44, 26, 44],
  ],
};

const BACK_SHOULDER: Muscle = {
  surface: 'upperArm',
  rows: [
    [-0.12, 110, 200],
    [0.05, 94, 230],
    [0.2, 104, 214],
    [0.34, 120, 176],
    [0.44, 136, 154],
  ],
};

const WHOLE_SHOULDER: Muscle = {
  surface: 'upperArm',
  rows: [
    [-0.12, 10, 170],
    [0.05, 1, 179],
    [0.2, 14, 166],
    [0.34, 48, 132],
    [0.44, 80, 100],
  ],
};

const FOREARM: Muscle = {
  surface: 'forearm',
  rows: [
    [0.04, 0, FULL_TURN],
    [0.72, 0, FULL_TURN],
  ],
};

/** `trained` areas are shown only on the trained side of a two-sided exercise. */
const AREAS: Record<AreaName, { muscles: readonly Muscle[]; sides: 'both' | 'trained' }> = {
  chest: { muscles: [CHEST], sides: 'both' },
  triceps: { muscles: [TRICEPS], sides: 'both' },
  frontShoulders: { muscles: [FRONT_SHOULDER], sides: 'both' },
  back: { muscles: [BACK], sides: 'both' },
  upperBack: { muscles: [UPPER_BACK], sides: 'both' },
  spine: { muscles: [SPINE], sides: 'both' },
  biceps: { muscles: [BICEPS], sides: 'both' },
  backShoulders: { muscles: [BACK_SHOULDER], sides: 'both' },
  backShoulder: { muscles: [BACK_SHOULDER], sides: 'trained' },
  shoulders: { muscles: [WHOLE_SHOULDER], sides: 'both' },
  forearms: { muscles: [FOREARM], sides: 'both' },
  abdomen: { muscles: [ABDOMEN], sides: 'both' },
  buttocks: { muscles: [BUTTOCK, BUTTOCK_ON_THIGH], sides: 'both' },
  buttock: { muscles: [BUTTOCK, BUTTOCK_ON_THIGH], sides: 'trained' },
  outerHip: { muscles: [OUTER_HIP, OUTER_HIP_ON_THIGH], sides: 'trained' },
  frontHip: { muscles: [FRONT_HIP, FRONT_HIP_ON_THIGH], sides: 'trained' },
  thighs: { muscles: [FRONT_THIGH, BACK_THIGH], sides: 'both' },
  frontThighs: { muscles: [FRONT_THIGH], sides: 'both' },
  frontThigh: { muscles: [FRONT_THIGH], sides: 'trained' },
  backThighs: { muscles: [BACK_THIGH], sides: 'both' },
  innerThighs: { muscles: [INNER_THIGH], sides: 'both' },
  calves: { muscles: [CALF], sides: 'both' },
  ankles: { muscles: [ANKLE], sides: 'both' },
};

export function findMuscles(areas: readonly AreaName[], surface: MuscleSurface, isTrainedSide: boolean): Muscle[] {
  return areas
    .map((area) => AREAS[area])
    .filter(({ sides }) => sides === 'both' || isTrainedSide)
    .flatMap(({ muscles }) => muscles)
    .filter((muscle) => muscle.surface === surface);
}

type MuscleOnBody = { muscle: Muscle; surface: Surface; side: 'left' | 'right'; camera: Camera };

/** Draws the part of the muscle that faces the viewer. Nothing is left of a muscle on the far side. */
export function drawMuscle({ muscle, surface, side, camera }: MuscleOnBody): string {
  const outerEdge: ScreenPoint[] = [];
  const innerEdge: ScreenPoint[] = [];

  for (const [position, from, to] of getSmoothRows(muscle.rows)) {
    const section = surface.getSection(position);
    const facing = getFacingAngle(section, camera);
    const visible = side === 'right' ? getVisibleRange(from, to, facing) : getVisibleRange(-to, -from, facing);

    if (visible !== undefined) {
      innerEdge.push(project(getSurfacePoint(section, visible.from), camera));
      outerEdge.push(project(getSurfacePoint(section, visible.to), camera));
    }
  }

  return drawSmoothPolygon([...innerEdge, ...outerEdge.toReversed()]);
}

function getVisibleRange(from: number, to: number, facing: number): { from: number; to: number } | undefined {
  const isAllAround = to - from >= FULL_TURN;
  const middle = (from + to) / 2;
  const turns = Math.round((facing - middle) / FULL_TURN) * FULL_TURN;
  const visibleFrom = isAllAround ? facing - VISIBLE_ANGLE : Math.max(from + turns, facing - VISIBLE_ANGLE);
  const visibleTo = isAllAround ? facing + VISIBLE_ANGLE : Math.min(to + turns, facing + VISIBLE_ANGLE);

  return visibleFrom < visibleTo ? { from: visibleFrom, to: visibleTo } : undefined;
}

/** Adds rows between the given ones, so that the edges are curves. */
function getSmoothRows(rows: readonly MuscleRow[]): MuscleRow[] {
  return rows.flatMap((row, index) => {
    const next = rows[index + 1];

    if (next === undefined) {
      return [row];
    }

    return Array.from({ length: ROWS_BETWEEN_POINTS }, (_, step): MuscleRow => {
      const share = step / ROWS_BETWEEN_POINTS;
      const eased = share * share * (3 - 2 * share);

      return [
        row[0] + (next[0] - row[0]) * share,
        row[1] + (next[1] - row[1]) * eased,
        row[2] + (next[2] - row[2]) * eased,
      ];
    });
  });
}
