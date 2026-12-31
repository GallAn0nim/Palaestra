import type { LegTarget } from '../geometry/pose';
import { buildSymmetricPose, FORWARD, STANDING_ANKLE, UP } from './buildPose';
import type { Figure } from './figure';

const FOOT: LegTarget = { ankle: [0, STANDING_ANKLE, 16], knee: [1, 0.2, 0.42], foot: [1, 0, 0.35], instep: UP };

const STANDING = buildSymmetricPose({
  pelvis: [0, 95, 0],
  lowerTrunk: UP,
  upperTrunk: UP,
  head: UP,
  face: FORWARD,
  arm: { wrist: [12, 86, 24], elbow: [-1, 0, 0.5], hand: [0.3, -1, 0], palm: [0, 0, -1] },
  leg: FOOT,
});

const LOWEST = buildSymmetricPose({
  pelvis: [-23, 42, 0],
  lowerTrunk: [0.55, 1, 0],
  upperTrunk: [0.5, 1, 0],
  head: [0.18, 1, 0],
  face: FORWARD,
  arm: { wrist: [55, 80, 14], elbow: [0, -1, 0.7], hand: [1, 0.05, 0], palm: [0, -1, -0.3] },
  leg: FOOT,
});

export const squat: Figure = {
  movement: {
    keyPoses: [
      { at: 0, pose: STANDING },
      { at: 0.5, pose: LOWEST },
    ],
    easing: 'settling',
  },
  contacts: [
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0.5,
  hands: 'relaxed',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 55, rise: 10 } },
  ],
  areas: ['frontThighs', 'buttocks'],
};
