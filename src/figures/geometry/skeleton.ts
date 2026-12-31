import { BODY } from './body';
import type { ArmTarget, LegTarget, Pose, TrunkPart } from './pose';
import { cross, getDistance, move, normalize, squareTo, subtract, type Vector } from './vector';

export type TrunkFrame = { up: Vector; right: Vector; front: Vector };

export type Arm = {
  shoulder: Vector;
  elbow: Vector;
  wrist: Vector;
  hand: Vector;
  palm: Vector;
  /** Where the elbow points: the side of the triceps. */
  back: Vector;
  /** Centimetres between the wrist and a target that is out of reach. */
  missedBy: number;
};

export type Leg = {
  hip: Vector;
  knee: Vector;
  ankle: Vector;
  foot: Vector;
  instep: Vector;
  /** Where the knee points: the side of the front of the thigh. */
  front: Vector;
  /** Centimetres between the ankle and a target that is out of reach. */
  missedBy: number;
};

export type Skeleton = {
  pelvis: Vector;
  waist: Vector;
  chest: Vector;
  neck: Vector;
  head: Vector;
  lowerTrunk: TrunkFrame;
  upperTrunk: TrunkFrame;
  headFrame: { up: Vector; face: Vector };
  arms: { left: Arm; right: Arm };
  legs: { left: Leg; right: Leg };
};

/** Keeps a limb from becoming perfectly straight, where the direction of its joint would be lost. */
const LONGEST_REACH = 0.9995;

export function buildSkeleton(pose: Pose): Skeleton {
  const lowerTrunk = getFrame(pose.lowerTrunk);
  const upperTrunk = getFrame(pose.upperTrunk);
  const waist = move(pose.pelvis, lowerTrunk.up, BODY.pelvisToWaist);
  const chest = move(waist, upperTrunk.up, BODY.waistToChest);
  const neck = move(chest, upperTrunk.up, BODY.chestToNeck);
  const headUp = normalize(pose.head.up);

  function buildArm(target: ArmTarget, direction: 1 | -1): Arm {
    const middle = move(chest, upperTrunk.up, BODY.shoulderAboveChest);
    const shoulder = move(middle, upperTrunk.right, direction * BODY.shoulderHalfWidth);
    const { joint, end, side, missedBy } = bendLimb({
      start: shoulder,
      target: target.wrist,
      pole: target.elbow,
      upperLength: BODY.upperArm,
      lowerLength: BODY.forearm,
    });
    const hand = normalize(target.hand);

    return { shoulder, elbow: joint, wrist: end, hand, palm: squareTo(hand, target.palm), back: side, missedBy };
  }

  function buildLeg(target: LegTarget, direction: 1 | -1): Leg {
    const middle = move(pose.pelvis, lowerTrunk.up, -BODY.hipBelowPelvis);
    const hip = move(middle, lowerTrunk.right, direction * BODY.hipHalfWidth);
    const { joint, end, side, missedBy } = bendLimb({
      start: hip,
      target: target.ankle,
      pole: target.knee,
      upperLength: BODY.thigh,
      lowerLength: BODY.shin,
    });
    const foot = normalize(target.foot);

    return { hip, knee: joint, ankle: end, foot, instep: squareTo(foot, target.instep), front: side, missedBy };
  }

  return {
    pelvis: pose.pelvis,
    waist,
    chest,
    neck,
    head: move(neck, headUp, BODY.neckToHead),
    lowerTrunk,
    upperTrunk,
    headFrame: { up: headUp, face: squareTo(headUp, pose.head.face) },
    arms: { left: buildArm(pose.arms.left, -1), right: buildArm(pose.arms.right, 1) },
    legs: { left: buildLeg(pose.legs.left, -1), right: buildLeg(pose.legs.right, 1) },
  };
}

function getFrame(part: TrunkPart): TrunkFrame {
  const up = normalize(part.up);
  const right = squareTo(up, part.right);

  return { up, right, front: cross(up, right) };
}

type Limb = { start: Vector; target: Vector; pole: Vector; upperLength: number; lowerLength: number };

/** Two-bone inverse kinematics. A target out of reach leaves the limb straight and short of it. */
function bendLimb({ start, target, pole, upperLength, lowerLength }: Limb) {
  const wantedDistance = getDistance(start, target);
  const distance = Math.min(wantedDistance, (upperLength + lowerLength) * LONGEST_REACH);
  const direction = normalize(subtract(target, start));
  const along = (upperLength ** 2 - lowerLength ** 2 + distance ** 2) / (2 * distance);
  const aside = Math.sqrt(Math.max(0, upperLength ** 2 - along ** 2));
  const side = squareTo(direction, pole);

  return {
    joint: move(move(start, direction, along), side, aside),
    end: move(start, direction, distance),
    side,
    missedBy: wantedDistance - distance,
  };
}
