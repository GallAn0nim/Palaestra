import { buildSymmetricPose, FORWARD, STANDING_ANKLE, UP } from './buildPose';
import type { Figure } from './figure';

const HORSE_STANCE = buildSymmetricPose({
  pelvis: [-6, 53, 0],
  lowerTrunk: [0.1, 1, 0],
  upperTrunk: [0.06, 1, 0],
  head: UP,
  face: FORWARD,
  arm: { wrist: [20, 79, 2.6], elbow: [-0.3, -0.6, 1], hand: [0.4, 1, 0], palm: [0, 0, -1] },
  leg: { ankle: [0, STANDING_ANKLE, 50], knee: [0.6, 0.2, 1], foot: [0.75, 0, 0.65], instep: UP },
});

export const horse: Figure = {
  movement: { keyPoses: [{ at: 0, pose: HORSE_STANCE }], easing: 'settling' },
  contacts: [
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'flat',
  views: [
    { name: 'front', angle: { turn: 90, rise: 6 } },
    { name: 'side', angle: { turn: 0, rise: 5 } },
  ],
  areas: ['innerThighs', 'frontThighs', 'buttocks'],
};
