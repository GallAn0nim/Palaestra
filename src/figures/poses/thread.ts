import { mirrorArm, mirrorLeg, type Pose } from '../geometry/pose';
import { DOWN, RIGHT, UP } from './buildPose';
import { KNEELING_ARM, KNEELING_LEG } from './cat';
import type { Figure } from './figure';

const LEGS = { left: mirrorLeg(KNEELING_LEG), right: KNEELING_LEG };
const SUPPORT_ARM = mirrorArm(KNEELING_ARM);

const ON_ALL_FOURS: Pose = {
  pelvis: [0, 48.9, 0],
  lowerTrunk: { up: [1, 0.03, 0], right: RIGHT },
  upperTrunk: { up: [1, 0.27, 0], right: RIGHT },
  head: { up: [1, 0.15, 0], face: DOWN },
  arms: { left: SUPPORT_ARM, right: KNEELING_ARM },
  legs: LEGS,
};

const THREADED: Pose = {
  pelvis: [0, 48.9, 0],
  lowerTrunk: { up: [1, 0.03, 0], right: RIGHT },
  upperTrunk: { up: [1, -0.51, 0], right: [0, -0.76, 0.6] },
  head: { up: [0.5, -1, 0], face: [0.2, 0, -1] },
  arms: {
    left: SUPPORT_ARM,
    right: { wrist: [30, 5, -36], elbow: [0.6, -0.5, 0.3], hand: [-0.1, -0.05, -1], palm: UP },
  },
  legs: LEGS,
};

export const thread: Figure = {
  movement: {
    keyPoses: [
      { at: 0, pose: ON_ALL_FOURS },
      { at: 0.5, pose: THREADED },
    ],
    easing: 'settling',
  },
  contacts: [
    { part: 'hand', side: 'left', on: 'floor' },
    { part: 'knee', side: 'left', on: 'floor' },
    { part: 'knee', side: 'right', on: 'floor' },
  ],
  mainMoment: 0.5,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 8 } },
    { name: 'front', angle: { turn: 90, rise: 12 } },
  ],
  areas: ['upperBack', 'backShoulder'],
};
