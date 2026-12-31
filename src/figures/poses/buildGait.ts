import type { KeyPose } from '../geometry/movement';
import { type ArmTarget, type LegTarget, mirrorArm, mirrorLeg, type Pose } from '../geometry/pose';
import type { Vector } from '../geometry/vector';
import { FORWARD, UP } from './buildPose';

/** One moment of the right side. Points are centimetres forward of the hips and above the floor. */
export type GaitStep = {
  ankle: readonly [forward: number, height: number];
  foot: readonly [forward: number, up: number];
  wrist: readonly [forward: number, height: number];
  pelvisHeight: number;
};

type Gait = {
  steps: readonly [GaitStep, ...GaitStep[]];
  /** How far the trunk leans forward for each centimetre up. */
  lean: number;
  hand: Vector;
};

const ANKLE_WIDTH = 7;
const WRIST_WIDTH = 21;
/** Turns the shoulders with the arms. */
const SHOULDER_TURN = 0.004;

/** The left side does the same as the right one, half a cycle later. */
export function buildGait({ steps, lean, hand }: Gait): [KeyPose, ...KeyPose[]] {
  const [first, ...others] = steps;

  function buildKeyPose(step: GaitStep, index: number): KeyPose {
    const opposite = steps[(index + steps.length / 2) % steps.length] ?? step;

    return { at: index / steps.length, pose: buildPose(step, opposite) };
  }

  function buildPose(right: GaitStep, left: GaitStep): Pose {
    const turn = (right.wrist[0] - left.wrist[0]) * SHOULDER_TURN;

    return {
      pelvis: [0, right.pelvisHeight, 0],
      lowerTrunk: { up: [lean, 1, 0], right: [-turn / 2, 0, 1] },
      upperTrunk: { up: [lean, 1, 0], right: [turn, 0, 1] },
      head: { up: [lean / 2, 1, 0], face: FORWARD },
      arms: { left: mirrorArm(buildArm(left, hand)), right: buildArm(right, hand) },
      legs: { left: mirrorLeg(buildLeg(left)), right: buildLeg(right) },
    };
  }

  return [buildKeyPose(first, 0), ...others.map((step, index) => buildKeyPose(step, index + 1))];
}

function buildArm({ wrist }: GaitStep, hand: Vector): ArmTarget {
  return { wrist: [wrist[0], wrist[1], WRIST_WIDTH], elbow: [-1, -0.4, 0.3], hand, palm: [0, 0, -1] };
}

function buildLeg({ ankle, foot }: GaitStep): LegTarget {
  return {
    ankle: [ankle[0], ankle[1], ANKLE_WIDTH],
    knee: FORWARD,
    foot: [foot[0], foot[1], 0.05],
    instep: foot[1] < -0.5 ? [1, 0.5, 0] : UP,
  };
}
