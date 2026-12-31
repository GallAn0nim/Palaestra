import { HAND } from '../geometry/body';
import { type Camera, project, type ScreenPoint } from '../geometry/camera';
import type { Arm } from '../geometry/skeleton';
import { cross, move } from '../geometry/vector';
import type { Figure } from '../poses/figure';
import { drawChain } from './shapes';

type Hand = { arm: Arm; side: 'left' | 'right'; shape: Figure['hands']; camera: Camera };

export function drawHand({ arm: { wrist, hand, palm }, side, shape, camera }: Hand): string {
  const towardsThumb = move([0, 0, 0], cross(hand, palm), side === 'right' ? 1 : -1);
  const at = (forward: number, aside: number, inwards = 0) =>
    project(move(move(move(wrist, hand, forward), towardsThumb, aside), palm, inwards), camera);
  const palmParts = [-1.7, 0, 1.7].map((aside) =>
    drawChain([
      { center: at(0, aside * 0.5), radius: 2.4 },
      { center: at(HAND.knuckles, aside), radius: 1.9 },
    ]),
  );
  const fingers = [-2.7, -0.9, 0.9, 2.7].map((aside) => drawFinger(shape, aside, at));
  const thumbTip = shape === 'grip' ? at(8, 2.6, 5) : at(8.5, 5.6, 0.6);
  const thumb = drawChain([
    { center: at(2, 1.6), radius: 1.6 },
    { center: at(5, 4, shape === 'grip' ? 2.4 : 0.4), radius: 1.4 },
    { center: thumbTip, radius: 1 },
  ]);

  return [...palmParts, ...fingers, thumb].join('');
}

type PlaceOnHand = (forward: number, aside: number, inwards?: number) => ScreenPoint;

function drawFinger(shape: Figure['hands'], aside: number, at: PlaceOnHand): string {
  const length = HAND.fingertips - Math.abs(aside + 0.4) * 0.6;
  const knuckle = { center: at(HAND.knuckles, aside), radius: 1.35 };

  switch (shape) {
    case 'flat':
      return drawChain([knuckle, { center: at(length, aside * 1.25), radius: 0.95 }]);
    case 'relaxed':
      return drawChain([
        knuckle,
        { center: at(HAND.knuckles + 4, aside, 1), radius: 1.2 },
        { center: at(length - 1, aside * 0.9, 3), radius: 0.95 },
      ]);
    case 'grip':
      return drawChain([
        knuckle,
        { center: at(HAND.knuckles + 3, aside, 2.6), radius: 1.35 },
        { center: at(HAND.knuckles + 0.6, aside, 5.6), radius: 1.3 },
        { center: at(HAND.knuckles - 3, aside, 5), radius: 1.1 },
      ]);
  }
}
