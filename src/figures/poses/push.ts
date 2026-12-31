import type { ArmTarget, LegTarget } from '../geometry/pose';
import { buildSymmetricPose, DOWN, PLANTED_WRIST } from './buildPose';
import type { Figure } from './figure';

const TOES: LegTarget = { ankle: [-82, 16.4, 8], knee: DOWN, foot: [0.3, -1, 0], instep: [1, 0.3, 0] };

function plantHand(elbow: ArmTarget['elbow']): ArmTarget {
  return { wrist: [40, PLANTED_WRIST, 25], elbow, hand: [1, -0.09, 0], palm: DOWN };
}

const TOP = buildSymmetricPose({
  pelvis: [0, 42.5, 0],
  lowerTrunk: [1, 0.35, 0],
  upperTrunk: [1, 0.35, 0],
  head: [1, 0.25, 0],
  face: DOWN,
  arm: plantHand([-1, 0, 0.4]),
  leg: TOES,
});

const BOTTOM = buildSymmetricPose({
  pelvis: [4.8, 17.5, 0],
  lowerTrunk: [1, 0.04, 0],
  upperTrunk: [1, 0.04, 0],
  head: [1, 0.08, 0],
  face: DOWN,
  arm: plantHand([-1, 0.4, 0.8]),
  leg: TOES,
});

export const push: Figure = {
  movement: {
    keyPoses: [
      { at: 0, pose: TOP },
      { at: 0.5, pose: BOTTOM },
    ],
    easing: 'settling',
  },
  contacts: [
    { part: 'hand', side: 'left', on: 'floor' },
    { part: 'hand', side: 'right', on: 'floor' },
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0.5,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 54, rise: 13 } },
  ],
  areas: ['chest', 'triceps', 'frontShoulders'],
};
