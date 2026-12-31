import type { ArmTarget, LegTarget } from '../geometry/pose';
import type { Vector } from '../geometry/vector';
import { buildSymmetricPose, FORWARD, RIGHT, STANDING_ANKLE, UP } from './buildPose';
import { DOOR_POST } from './equipment';
import type { Figure } from './figure';

const FOOT: LegTarget = { ankle: [44, STANDING_ANKLE, 10], knee: FORWARD, foot: [1, 0, 0.15], instep: UP };
const GRIP: ArmTarget = {
  wrist: [DOOR_POST.x - 6, 112, DOOR_POST.z - 3],
  elbow: [-1, -0.5, 0.5],
  hand: FORWARD,
  palm: RIGHT,
};

function lean(pelvis: Vector, trunk: Vector) {
  return buildSymmetricPose({
    pelvis,
    lowerTrunk: trunk,
    upperTrunk: trunk,
    head: [trunk[0] / 2, 1, 0],
    face: FORWARD,
    arm: GRIP,
    leg: FOOT,
  });
}

export const row: Figure = {
  movement: {
    keyPoses: [
      { at: 0, pose: lean([13, 90.6, 0], [-0.36, 1, 0]) },
      { at: 0.5, pose: lean([34, 95.2, 0], [-0.13, 1, 0]) },
    ],
    easing: 'settling',
  },
  contacts: [
    { part: 'hand', side: 'left', on: 'equipment' },
    { part: 'hand', side: 'right', on: 'equipment' },
    { part: 'foot', side: 'left', on: 'floor' },
    { part: 'foot', side: 'right', on: 'floor' },
  ],
  mainMoment: 0,
  hands: 'grip',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterBack', angle: { turn: -48, rise: 12 } },
  ],
  areas: ['back', 'biceps', 'backShoulders'],
  equipment: 'doorFrame',
};
