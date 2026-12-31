import { type ArmTarget, type LegTarget, mirrorArm, mirrorLeg, type Pose } from '../geometry/pose';
import type { Vector } from '../geometry/vector';

export const RIGHT: Vector = [0, 0, 1];
export const UP: Vector = [0, 1, 0];
export const DOWN: Vector = [0, -1, 0];
export const FORWARD: Vector = [1, 0, 0];

/** Height of the ankle above the floor when the whole foot stands on it. */
export const STANDING_ANKLE = 8;

/** Height of the wrist above the floor when the palm lies on it. */
export const PLANTED_WRIST = 3.5;

type SymmetricPose = {
  pelvis: Vector;
  lowerTrunk: Vector;
  upperTrunk: Vector;
  head: Vector;
  /** Where the face looks. */
  face: Vector;
  /** The right limbs; the left ones are their mirror image. */
  arm: ArmTarget;
  leg: LegTarget;
};

/** A pose in which both sides of the body do the same and the trunk is not turned. */
export function buildSymmetricPose({ pelvis, lowerTrunk, upperTrunk, head, face, arm, leg }: SymmetricPose): Pose {
  return {
    pelvis,
    lowerTrunk: { up: lowerTrunk, right: RIGHT },
    upperTrunk: { up: upperTrunk, right: RIGHT },
    head: { up: head, face },
    arms: { left: mirrorArm(arm), right: arm },
    legs: { left: mirrorLeg(leg), right: leg },
  };
}
