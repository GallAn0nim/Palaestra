import type { ExerciseId } from '@/exercises/exercises';
import type { Figure } from './figure';
import { hollow } from './hollow';
import { push } from './push';
import { squat } from './squat';

export const FIGURES = { push, squat, hollow } satisfies Partial<Record<ExerciseId, Figure>>;
