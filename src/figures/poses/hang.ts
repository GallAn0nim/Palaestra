import { buildSymmetricPose, FORWARD, UP } from './buildPose';
import { BAR_HEIGHT } from './equipment';
import type { Figure } from './figure';

const HANGING = buildSymmetricPose({
  pelvis: [0, 110.3, 0],
  lowerTrunk: UP,
  upperTrunk: UP,
  head: [0.05, 1, 0],
  face: FORWARD,
  arm: { wrist: [-2.6, BAR_HEIGHT - 8.5, 24], elbow: [0.6, 0, 0.8], hand: UP, palm: FORWARD },
  leg: { ankle: [-3, 23.2, 8], knee: FORWARD, foot: [0.6, -1, 0], instep: [1, 0.6, 0] },
});

export const hang: Figure = {
  movement: { keyPoses: [{ at: 0, pose: HANGING }], easing: 'settling' },
  contacts: [
    { part: 'hand', side: 'left', on: 'equipment' },
    { part: 'hand', side: 'right', on: 'equipment' },
  ],
  mainMoment: 0,
  hands: 'grip',
  views: [
    { name: 'front', angle: { turn: 90, rise: 4 } },
    { name: 'side', angle: { turn: 0, rise: 4 } },
  ],
  areas: ['forearms', 'back'],
  equipment: 'bar',
};
