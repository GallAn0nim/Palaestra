import { combinePoses, type Pose } from './pose';

export type KeyPose = {
  /** Moment in the cycle, from 0 up to 1. The first key pose is at 0. */
  at: number;
  pose: Pose;
};

export type Movement = {
  keyPoses: readonly [KeyPose, ...KeyPose[]];
  /** `settling` slows down at every key pose, `flowing` passes through them, as in running. */
  easing: 'settling' | 'flowing';
};

/** `phase` 0 and 1 are the same moment, so the cycle repeats without a jump. */
export function getPoseAt({ keyPoses, easing }: Movement, phase: number): Pose {
  const moment = phase - Math.floor(phase);
  const count = keyPoses.length;
  const nextIndex = keyPoses.findIndex(({ at }) => at > moment);
  const index = nextIndex === -1 ? count - 1 : nextIndex - 1;

  const getKeyPose = (position: number) => keyPoses[(position + count) % count] ?? keyPoses[0];
  const current = getKeyPose(index);
  const next = getKeyPose(index + 1);

  if (current === next) {
    return current.pose;
  }

  const length = (nextIndex === -1 ? 1 : next.at) - current.at;
  const share = (moment - current.at) / length;

  if (easing === 'settling') {
    const eased = (1 - Math.cos(Math.PI * share)) / 2;

    return combinePoses([current.pose, next.pose], [1 - eased, eased]);
  }

  const poses = [getKeyPose(index - 1), current, next, getKeyPose(index + 2)].map(({ pose }) => pose);

  return combinePoses(poses, getCurveWeights(share));
}

/** Catmull-Rom weights: a smooth curve that goes through all key poses. */
function getCurveWeights(share: number): number[] {
  const square = share ** 2;
  const cube = share ** 3;

  return [
    (-cube + 2 * square - share) / 2,
    (3 * cube - 5 * square + 2) / 2,
    (-3 * cube + 4 * square + share) / 2,
    (cube - square) / 2,
  ];
}
