import { expect, test } from 'vitest';
import { EXERCISES } from '@/exercises/exercises';
import { getCycleSeconds, getPhase } from './cycle';
import { FIGURES } from './poses';
import { isHold } from './poses/figure';

test('a cycle of guided repetitions starts again with every repetition', () => {
  const cycleSeconds = getCycleSeconds('cat') ?? 0;
  const getPhaseAt = (seconds: number) =>
    getPhase({ elapsedMilliseconds: 0, measuredAt: 0, isRunning: true }, seconds * 1000, cycleSeconds);

  expect(cycleSeconds).toBe(6);
  expect(getPhaseAt(12)).toBe(0);
  expect(getPhaseAt(15)).toBe(0.5);
});

test('exactly the exercises with movement have a cycle', () => {
  for (const { id } of EXERCISES) {
    expect({ id, hasCycle: getCycleSeconds(id) !== undefined }).toEqual({ id, hasCycle: !isHold(FIGURES[id]) });
  }
});
