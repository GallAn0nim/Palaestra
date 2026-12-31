import { buildSymmetricPose, DOWN, FORWARD, PLANTED_WRIST } from './buildPose';
import type { Figure } from './figure';

const DOWNWARD_DOG = buildSymmetricPose({
  pelvis: [0, 76, 0],
  lowerTrunk: [0.68, -0.73, 0],
  upperTrunk: [0.7, -0.72, 0],
  head: [0.72, -0.75, 0],
  face: [-1, -0.6, 0],
  arm: { wrist: [64, PLANTED_WRIST, 18], elbow: [0, 0.3, 1], hand: [1, -0.09, 0], palm: DOWN },
  leg: { ankle: [-47, 11, 9], knee: FORWARD, foot: [1, -0.2, 0], instep: [0.2, 1, 0] },
});

export const dog: Figure = {
  movement: { keyPoses: [{ at: 0, pose: DOWNWARD_DOG }], easing: 'settling' },
  contacts: [
    { part: 'hand', side: 'left', on: 'floor' },
    { part: 'hand', side: 'right', on: 'floor' },
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterBack', angle: { turn: -45, rise: 18 } },
  ],
  areas: ['backThighs', 'calves', 'shoulders'],
};
