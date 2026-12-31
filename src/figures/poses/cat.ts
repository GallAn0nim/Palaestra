import type { ArmTarget, LegTarget } from '../geometry/pose';
import { buildSymmetricPose, DOWN, FORWARD, PLANTED_WRIST } from './buildPose';
import type { Figure } from './figure';

export const KNEELING_LEG: LegTarget = { ankle: [-45, 5, 9], knee: DOWN, foot: [-1, -0.12, 0], instep: DOWN };
export const KNEELING_ARM: ArmTarget = {
  wrist: [41, PLANTED_WRIST, 17],
  elbow: [-1, 0, 0.5],
  hand: [1, -0.09, 0],
  palm: DOWN,
};

const COW = buildSymmetricPose({
  pelvis: [0, 48.5, 0],
  lowerTrunk: [1, -0.12, 0],
  upperTrunk: [1, 0.42, 0],
  head: [1, 0.9, 0],
  face: FORWARD,
  arm: KNEELING_ARM,
  leg: KNEELING_LEG,
});

const CAT = buildSymmetricPose({
  pelvis: [-0.8, 51, 0],
  lowerTrunk: [1, 0.95, 0],
  upperTrunk: [1, -0.34, 0],
  head: [0.6, -1, 0],
  face: [-1, -0.5, 0],
  arm: KNEELING_ARM,
  leg: KNEELING_LEG,
});

export const cat: Figure = {
  movement: {
    keyPoses: [
      { at: 0, pose: COW },
      { at: 0.5, pose: CAT },
    ],
    easing: 'settling',
  },
  contacts: [
    { part: 'hand', side: 'left', on: 'floor' },
    { part: 'hand', side: 'right', on: 'floor' },
    { part: 'knee', side: 'left', on: 'floor' },
    { part: 'knee', side: 'right', on: 'floor' },
  ],
  mainMoment: 0.5,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 45, rise: 24 } },
  ],
  areas: ['spine', 'abdomen'],
};
