import { buildGait, type GaitStep } from './buildGait';
import type { Figure } from './figure';

/** One leg through a whole cycle: landing, pushing off, folding behind the body and swinging forward. */
const STEPS: readonly [GaitStep, ...GaitStep[]] = [
  { ankle: [20, 11], foot: [1, 0.12], wrist: [-6, 98], pelvisHeight: 92 },
  { ankle: [-2, 8], foot: [1, 0], wrist: [4, 98], pelvisHeight: 90 },
  { ankle: [-26, 13], foot: [1, -0.35], wrist: [16, 104], pelvisHeight: 92 },
  { ankle: [-50, 30], foot: [0.6, -1], wrist: [26, 114], pelvisHeight: 95 },
  { ankle: [-52, 52], foot: [0.1, -1], wrist: [30, 118], pelvisHeight: 92 },
  { ankle: [-22, 54], foot: [0.5, -1], wrist: [20, 108], pelvisHeight: 90 },
  { ankle: [14, 42], foot: [1, -0.35], wrist: [8, 100], pelvisHeight: 92 },
  { ankle: [32, 25], foot: [1, 0.1], wrist: [-4, 97], pelvisHeight: 95 },
];

export const run: Figure = {
  movement: { keyPoses: buildGait({ steps: STEPS, lean: 0.12, hand: [0.8, 0.5, -0.2] }), easing: 'flowing' },
  contacts: [],
  mainMoment: 0.44,
  hands: 'relaxed',
  views: [
    { name: 'side', angle: { turn: 0, rise: 5 } },
    { name: 'threeQuarterFront', angle: { turn: 50, rise: 10 } },
  ],
  areas: ['thighs', 'buttocks', 'calves'],
};
