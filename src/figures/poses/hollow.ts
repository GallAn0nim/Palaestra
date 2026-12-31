import { buildSymmetricPose, UP } from './buildPose';
import type { Figure } from './figure';

const HOLLOW = buildSymmetricPose({
  pelvis: [0, 10.5, 0],
  lowerTrunk: [-1, -0.12, 0],
  upperTrunk: [-1, 0.38, 0],
  head: [-1, 0.75, 0],
  face: [0.4, 1, 0],
  arm: { wrist: [-93, 56, 15], elbow: [0, 1, 0.8], hand: [-1, 0.4, 0], palm: [0.4, 1, 0] },
  leg: { ankle: [85.3, 28, 7], knee: UP, foot: [1, 0.05, 0], instep: UP },
});

export const hollow: Figure = {
  movement: { keyPoses: [{ at: 0, pose: HOLLOW }], easing: 'settling' },
  contacts: [],
  mainMoment: 0,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterAbove', angle: { turn: 35, rise: 34 }, closer: { head: 25 } },
  ],
  areas: ['abdomen'],
};
