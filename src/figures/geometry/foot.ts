import { FOOT } from './body';
import type { Leg } from './skeleton';
import { move, scale, type Vector } from './vector';

/** How steeply a planted foot points down when only its toes touch the floor. */
const TIPTOE_SLOPE = -0.6;

export type FootPoints = {
  heel: Vector;
  ball: Vector;
  toes: Vector;
  /** From the toes towards the ground under them. */
  underToes: Vector;
};

/** The toes of a planted foot stay flat on the floor while the rest of the foot is lifted. */
export function getFootPoints({ ankle, foot, instep }: Leg, isPlanted: boolean): FootPoints {
  const heel = move(move(ankle, foot, -FOOT.heelBack), instep, -FOOT.heelDown);
  const ball = move(move(ankle, foot, FOOT.ballForward), instep, -FOOT.ballDown);

  if (isPlanted && foot[1] < TIPTOE_SLOPE) {
    return { heel, ball, toes: move(ball, instep, FOOT.toesForward - FOOT.ballForward), underToes: foot };
  }

  const toes = move(move(ankle, foot, FOOT.toesForward), instep, -FOOT.toesDown);

  return { heel, ball, toes, underToes: scale(instep, -1) };
}
