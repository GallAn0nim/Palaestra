import type { ExerciseId } from '@/exercises/exercises';
import { cat } from './cat';
import { couch } from './couch';
import { deep } from './deep';
import { dog } from './dog';
import type { Figure } from './figure';
import { hang } from './hang';
import { hollow } from './hollow';
import { horse } from './horse';
import { ninety } from './ninety';
import { push } from './push';
import { row } from './row';
import { run } from './run';
import { squat } from './squat';
import { thread } from './thread';
import { walk } from './walk';

export const FIGURES: Record<ExerciseId, Figure> = {
  push,
  row,
  squat,
  hollow,
  hang,
  cat,
  thread,
  dog,
  couch,
  deep,
  horse,
  ninety,
  run,
  walk,
};
