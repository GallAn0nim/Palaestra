import { buildGait, type GaitStep } from './buildGait';
import type { Figure } from './figure';

/** One leg through a whole cycle: heel strike, standing, pushing off and swinging forward. */
const STEPS: readonly [GaitStep, ...GaitStep[]] = [
  { ankle: [31, 10.5], foot: [1, 0.3], wrist: [-20, 88], pelvisHeight: 91 },
  { ankle: [14, 8], foot: [1, 0], wrist: [-12, 86], pelvisHeight: 93 },
  { ankle: [-4, 8], foot: [1, 0], wrist: [2, 85], pelvisHeight: 95 },
  { ankle: [-22, 11], foot: [1, -0.22], wrist: [14, 87], pelvisHeight: 93 },
  { ankle: [-38, 19], foot: [1, -0.75], wrist: [23, 91], pelvisHeight: 91 },
  { ankle: [-26, 26], foot: [1, -0.8], wrist: [18, 89], pelvisHeight: 93 },
  { ankle: [2, 16], foot: [1, -0.15], wrist: [4, 85], pelvisHeight: 95 },
  { ankle: [24, 13], foot: [1, 0.2], wrist: [-10, 86], pelvisHeight: 93 },
];

export const walk: Figure = {
  movement: { keyPoses: buildGait({ steps: STEPS, lean: 0.04, hand: [0.3, -1, 0] }), easing: 'flowing' },
  contacts: [],
  mainMoment: 0,
  hands: 'relaxed',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 50, rise: 10 } },
  ],
  areas: ['calves', 'buttocks'],
};
