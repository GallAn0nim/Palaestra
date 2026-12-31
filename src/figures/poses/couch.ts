import type { Pose } from '../geometry/pose';
import { FORWARD, RIGHT, STANDING_ANKLE, UP } from './buildPose';
import { WALL_X } from './equipment';
import type { Figure } from './figure';

/** The right leg is the stretched one, with its shin against the wall. */
const STRETCHING: Pose = {
  pelvis: [-5.5, 47, 0],
  lowerTrunk: { up: UP, right: RIGHT },
  upperTrunk: { up: UP, right: RIGHT },
  head: { up: UP, face: FORWARD },
  arms: {
    left: { wrist: [15, 60, -14], elbow: [-1, 0, -0.6], hand: [1, -0.1, 0.2], palm: [-0.1, -1, 0] },
    right: { wrist: [13, 60, -3], elbow: [-1, 0, 0.8], hand: [1, -0.1, -0.3], palm: [-0.1, -1, 0] },
  },
  legs: {
    left: { ankle: [36, STANDING_ANKLE, -11], knee: [1, 1, -0.1], foot: FORWARD, instep: UP },
    right: { ankle: [WALL_X + 5, 47.8, 9], knee: [0.2, -1, 0], foot: UP, instep: [-1, 0, 0] },
  },
};

export const couch: Figure = {
  movement: { keyPoses: [{ at: 0, pose: STRETCHING }], easing: 'settling' },
  contacts: [
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'knee', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'relaxed',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 45, rise: 12 } },
  ],
  areas: ['frontHip', 'frontThigh'],
  equipment: 'wall',
};
