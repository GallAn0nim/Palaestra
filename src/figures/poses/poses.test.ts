import { expect, test } from 'vitest';
import { findProblems, measureLengths } from '../geometry/checks';
import { getPoseAt } from '../geometry/movement';
import { buildSkeleton } from '../geometry/skeleton';
import { FIGURES } from '.';

const PHASES = Array.from({ length: 20 }, (_, index) => index / 20);

const MOVEMENTS = Object.entries(FIGURES).map(([id, figure]) => ({
  id,
  figure,
  moments: PHASES.map((phase) => buildSkeleton(getPoseAt(figure.movement, phase))),
}));

test.each(MOVEMENTS)('$id is a movement a human body can do', ({ figure, moments }) => {
  expect(findProblems(moments, figure.contacts)).toEqual([]);
});

test('the body has the same proportions in every exercise and every moment', () => {
  const [first, ...others] = MOVEMENTS.flatMap(({ moments }) => moments).map(measureLengths);

  for (const lengths of others) {
    for (const [name, { measured }] of Object.entries(lengths)) {
      expect(measured / (first?.[name]?.measured ?? 0)).toBeCloseTo(1, 2);
    }
  }
});

test('Hollow Hold lies on its back', () => {
  const { lowerTrunk, pelvis, headFrame } = buildSkeleton(getPoseAt(FIGURES.hollow.movement, 0));

  expect(lowerTrunk.front[1]).toBeGreaterThan(0.9);
  expect(headFrame.face[1]).toBeGreaterThan(0);
  expect(pelvis[1]).toBeLessThan(12);
});
