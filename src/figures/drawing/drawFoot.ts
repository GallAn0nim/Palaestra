import { THICKNESS } from '../geometry/body';
import { type Camera, project } from '../geometry/camera';
import { getFootPoints } from '../geometry/foot';
import type { Leg } from '../geometry/skeleton';
import { cross, move, type Vector } from '../geometry/vector';
import { drawChain, type ScreenCircle } from './shapes';

type Foot = {
  leg: Leg;
  /** Planted toes stay flat on the floor while the rest of the foot is lifted. */
  isPlanted: boolean;
  camera: Camera;
};

export function drawFoot({ leg, isPlanted, camera }: Foot): { shoe: string; sole: string } {
  const { ankle, foot, instep } = leg;
  const aside = cross(instep, foot);
  const at = (forward: number, down: number): Vector => move(move(ankle, foot, forward), instep, -down);
  const { heel, ball, toes, underToes } = getFootPoints(leg, isPlanted);
  const circle = (center: Vector, radius: number): ScreenCircle => ({ center: project(center, camera), radius });

  const rows = [-1.6, 1.6].map((sideways) => {
    const shift = (point: Vector) => move(point, aside, sideways);

    return {
      shoe:
        drawChain([
          circle(move(heel, aside, sideways * 0.5), THICKNESS.heel),
          circle(at(1, 0.5), 4.3),
          circle(shift(at(6.5, 2.7)), 3.7),
          circle(shift(ball), THICKNESS.ball),
          circle(shift(toes), THICKNESS.toes),
        ]) +
        drawChain([circle(move(heel, aside, sideways * 0.5), THICKNESS.heel), circle(shift(ball), THICKNESS.ball)]),
      sole: drawChain([
        circle(move(move(heel, aside, sideways * 0.5), instep, -2.9), 1.3),
        circle(move(shift(ball), instep, -2.5), 1.3),
        circle(move(shift(toes), underToes, 2), 1.2),
      ]),
    };
  });

  return { shoe: rows.map(({ shoe }) => shoe).join(''), sole: rows.map(({ sole }) => sole).join('') };
}
