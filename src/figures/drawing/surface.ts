import type { Camera, ScreenPoint } from '../geometry/camera';
import { project } from '../geometry/camera';
import type { Arm, Leg, Skeleton } from '../geometry/skeleton';
import { cross, dot, mix, move, normalize, scale, squareTo, subtract, type Vector } from '../geometry/vector';
import type { ScreenCircle } from './shapes';

/** An oval slice of the body. `right` and `front` follow the body, not the screen. */
type Section = { center: Vector; right: Vector; front: Vector; halfWidth: number; halfDepth: number };

/** A part of the body as a stack of slices along its bone. */
export type Surface = {
  start: number;
  end: number;
  getSection: (position: number) => Section;
};

type ProfilePoint = {
  position: number;
  halfWidth: number;
  halfDepth: number;
  /** Moves the slice to the front, or to the back when negative. */
  forward: number;
};

const SECTION_POINTS = 18;
const TRUNK_BEND = { start: 7, waist: 17, end: 27 };

/** Positions are centimetres above the middle of the pelvis. */
const TRUNK_PROFILE: readonly ProfilePoint[] = [
  { position: -10, halfWidth: 8, halfDepth: 7, forward: -0.5 },
  { position: -5, halfWidth: 14.5, halfDepth: 10.2, forward: -1 },
  { position: 1, halfWidth: 15.6, halfDepth: 10.6, forward: -1 },
  { position: 9, halfWidth: 13.8, halfDepth: 9.4, forward: -0.2 },
  { position: 17, halfWidth: 12.4, halfDepth: 8.6, forward: 0.4 },
  { position: 26, halfWidth: 14, halfDepth: 9.8, forward: 0.4 },
  { position: 35, halfWidth: 16, halfDepth: 10.9, forward: 0.6 },
  { position: 41, halfWidth: 16.6, halfDepth: 9.6, forward: 0 },
  { position: 45, halfWidth: 13, halfDepth: 7.8, forward: -0.5 },
  { position: 48, halfWidth: 8.4, halfDepth: 6.2, forward: -0.8 },
  { position: 50, halfWidth: 6, halfDepth: 5.6, forward: -0.6 },
];

/** Positions along a limb go from 0 at its start to 1 at its end. */
const THIGH_PROFILE = buildRoundProfile([
  [0, 9.4, 0],
  [0.2, 9.3, 0.3],
  [0.45, 8.3, 0.8],
  [0.7, 6.9, 0.7],
  [0.88, 6, 0.2],
  [1, 5.8, 0],
]);

const SHIN_PROFILE = buildRoundProfile([
  [0, 5.8, 0],
  [0.12, 5.5, -0.3],
  [0.3, 5.8, -1.4],
  [0.5, 4.9, -1],
  [0.75, 3.7, -0.3],
  [1, 3.5, 0],
]);

const UPPER_ARM_PROFILE = buildRoundProfile([
  [0, 6.5, 0],
  [0.25, 5.8, 0.2],
  [0.55, 5, 0.3],
  [0.8, 4.2, 0],
  [1, 4.1, 0],
]);

const FOREARM_PROFILE = buildRoundProfile([
  [0, 4.1, 0],
  [0.2, 4.6, 0],
  [0.45, 4.1, 0],
  [0.8, 2.9, 0],
  [1, 2.6, 0],
]);

export function buildTrunkSurface({ pelvis, waist, chest, lowerTrunk, upperTrunk }: Skeleton): Surface {
  const bendStart = move(pelvis, lowerTrunk.up, TRUNK_BEND.start);
  const bendEnd = move(waist, upperTrunk.up, TRUNK_BEND.end - TRUNK_BEND.waist);

  function getSpine(position: number): { center: Vector; share: number } {
    const share = clamp((position - TRUNK_BEND.start) / (TRUNK_BEND.end - TRUNK_BEND.start), 0, 1);

    if (share === 0) {
      return { center: move(pelvis, lowerTrunk.up, position), share };
    }

    if (share === 1) {
      return { center: move(chest, upperTrunk.up, position - TRUNK_BEND.waist * 2), share };
    }

    return { center: mix(mix(bendStart, waist, share), mix(waist, bendEnd, share), share), share };
  }

  return {
    start: -10,
    end: 50,
    getSection: (position) => {
      const { center, share } = getSpine(position);
      const up = normalize(mix(lowerTrunk.up, upperTrunk.up, share));
      const right = squareTo(up, mix(lowerTrunk.right, upperTrunk.right, share));
      const front = cross(up, right);
      const { halfWidth, halfDepth, forward } = readProfile(TRUNK_PROFILE, position);

      return { center: move(center, front, forward), right, front, halfWidth, halfDepth };
    },
  };
}

export function buildThighSurface({ hip, knee, front }: Leg): Surface {
  return buildLimbSurface({ start: hip, end: knee, front, profile: THIGH_PROFILE });
}

export function buildShinSurface({ knee, ankle, front }: Leg): Surface {
  return buildLimbSurface({ start: knee, end: ankle, front, profile: SHIN_PROFILE });
}

export function buildUpperArmSurface({ shoulder, elbow, back }: Arm): Surface {
  const front = subtract([0, 0, 0], back);

  return buildLimbSurface({ start: shoulder, end: elbow, front, profile: UPPER_ARM_PROFILE });
}

export function buildForearmSurface({ elbow, wrist, hand, palm }: Arm): Surface {
  // The palm continues the inner side of the forearm, whichever way the wrist is bent.
  const axis = normalize(subtract(wrist, elbow));
  const front = subtract(scale(palm, dot(hand, axis)), scale(hand, dot(palm, axis)));

  return buildLimbSurface({ start: elbow, end: wrist, front, profile: FOREARM_PROFILE });
}

type Limb = { start: Vector; end: Vector; front: Vector; profile: readonly ProfilePoint[] };

function buildLimbSurface({ start, end, front, profile }: Limb): Surface {
  const up = normalize(subtract(start, end));
  const limbFront = squareTo(up, front);
  const right = cross(limbFront, up);

  return {
    start: 0,
    end: 1,
    getSection: (position) => {
      const { halfWidth, halfDepth, forward } = readProfile(profile, position);

      return {
        center: move(mix(start, end, position), limbFront, forward),
        right,
        front: limbFront,
        halfWidth,
        halfDepth,
      };
    },
  };
}

type Slices = { count: number; from?: number; to?: number };

/** Slices from one position to another, both included. */
export function sliceSurface(surface: Surface, { count, from = surface.start, to = surface.end }: Slices): Section[] {
  return Array.from({ length: count + 1 }, (_, index) => surface.getSection(from + ((to - from) * index) / count));
}

/** `angle` is measured in degrees from the front to the right of the body. */
export function getSurfacePoint({ center, right, front, halfWidth, halfDepth }: Section, angle: number): Vector {
  const radians = (angle * Math.PI) / 180;

  return move(move(center, right, halfWidth * Math.sin(radians)), front, halfDepth * Math.cos(radians));
}

/** The angle at which the surface faces the viewer. It is visible up to 90 degrees to both sides. */
export function getFacingAngle({ right, front, halfWidth, halfDepth }: Section, camera: Camera): number {
  const across = dot(right, camera.towards) / halfDepth;
  const forward = dot(front, camera.towards) / halfWidth;

  return (Math.atan2(across, forward) * 180) / Math.PI;
}

export function projectSection(section: Section, camera: Camera, growth = 0): ScreenPoint[] {
  const grown = {
    ...section,
    halfWidth: section.halfWidth + growth,
    halfDepth: section.halfDepth + growth,
  };

  return Array.from({ length: SECTION_POINTS }, (_, index) =>
    project(getSurfacePoint(grown, (index * 360) / SECTION_POINTS), camera),
  );
}

/** Limbs are round, so their slices look like circles from every side. */
export function projectRoundSection(section: Section, camera: Camera, growth = 0): ScreenCircle {
  return { center: project(section.center, camera), radius: section.halfWidth + growth };
}

function buildRoundProfile(points: readonly (readonly [position: number, radius: number, forward: number])[]) {
  return points.map(([position, radius, forward]) => ({
    position,
    halfWidth: radius,
    halfDepth: radius,
    forward,
  }));
}

function readProfile(profile: readonly ProfilePoint[], position: number): Omit<ProfilePoint, 'position'> {
  const nextIndex = profile.findIndex((point) => point.position >= position);
  const next = profile.at(nextIndex);
  const previous = profile[Math.max(0, nextIndex - 1)];

  if (next === undefined || previous === undefined || next === previous) {
    return next ?? { halfWidth: 0, halfDepth: 0, forward: 0 };
  }

  const share = (position - previous.position) / (next.position - previous.position);
  const eased = share * share * (3 - 2 * share);
  const blend = (from: number, to: number) => from + (to - from) * eased;

  return {
    halfWidth: blend(previous.halfWidth, next.halfWidth),
    halfDepth: blend(previous.halfDepth, next.halfDepth),
    forward: blend(previous.forward, next.forward),
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
