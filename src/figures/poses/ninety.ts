import type { Pose } from '../geometry/pose';
import { DOWN, FORWARD, PLANTED_WRIST, RIGHT } from './buildPose';
import type { Figure } from './figure';

/** The right leg is the front one: its thigh points forward and its shin lies across. The left leg points back. */
const SITTING: Pose = {
  pelvis: [0, 13.5, 0],
  lowerTrunk: { up: [0.35, 1, 0], right: RIGHT },
  upperTrunk: { up: [0.5, 1, 0], right: RIGHT },
  head: { up: [0.3, 1, 0], face: FORWARD },
  arms: {
    left: { wrist: [22, PLANTED_WRIST, -38], elbow: [-1, 0, -0.6], hand: [0.6, -0.1, -1], palm: DOWN },
    right: { wrist: [28, PLANTED_WRIST, 32], elbow: [-1, 0, 0.6], hand: [1, -0.09, 0.3], palm: DOWN },
  },
  legs: {
    left: { ankle: [-41, 6, -51], knee: [0.3, 0.1, -1], foot: [-0.7, 0, -0.7], instep: [0.6, 0.3, -0.6] },
    right: { ankle: [44, 6, -22], knee: [0.8, 0.1, 1], foot: [0.2, 0, -1], instep: [1, 0.4, 0.2] },
  },
};

export const ninety: Figure = {
  movement: { keyPoses: [{ at: 0, pose: SITTING }], easing: 'settling' },
  contacts: [
    { part: 'hand', side: 'left', on: 'floor' },
    { part: 'hand', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'flat',
  views: [
    { name: 'threeQuarterFront', angle: { turn: 28, rise: 20 } },
    { name: 'above', angle: { turn: 90, rise: 80 } },
  ],
  areas: ['buttock', 'outerHip'],
};
