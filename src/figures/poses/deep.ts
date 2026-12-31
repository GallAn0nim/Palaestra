import { buildSymmetricPose, FORWARD, STANDING_ANKLE, UP } from './buildPose';
import type { Figure } from './figure';

const DEEP_SQUAT = buildSymmetricPose({
  pelvis: [-21, 28, 0],
  lowerTrunk: [0.42, 1, 0],
  upperTrunk: [0.3, 1, 0],
  head: [0.05, 1, 0],
  face: FORWARD,
  arm: { wrist: [23, 62, 2.6], elbow: [0, -1, 0.7], hand: [0.25, 1, 0], palm: [0, 0, -1] },
  leg: { ankle: [0, STANDING_ANKLE, 19], knee: [1, 0.3, 0.7], foot: [1, 0, 0.6], instep: UP },
});

export const deep: Figure = {
  movement: { keyPoses: [{ at: 0, pose: DEEP_SQUAT }], easing: 'settling' },
  contacts: [
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'flat',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'front', angle: { turn: 90, rise: 6 } },
  ],
  areas: ['innerThighs', 'buttocks', 'ankles'],
};
