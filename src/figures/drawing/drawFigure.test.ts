import { expect, test } from 'vitest';
import { push } from '../poses/push';
import { run } from '../poses/run';
import { squat } from '../poses/squat';
import type { FigureDrawing } from './drawFigure';
import { prepareFigure } from './prepareFigure';

function getNames({ parts }: FigureDrawing) {
  return parts.map(({ name, fills, details, joints }) => [
    name,
    [...fills, ...details].map((layer) => layer.name),
    joints.length,
  ]);
}

function drawView(figure: typeof squat, viewIndex: number, phase: number): FigureDrawing {
  const { getMoment, views } = prepareFigure(figure, 'right');
  const drawing = views[viewIndex]?.draw(getMoment(phase));

  if (drawing === undefined) {
    throw new Error(`There is no view ${viewIndex}.`);
  }

  return drawing;
}

function getDetailPath(drawing: FigureDrawing, partName: string, detailName: string) {
  const part = drawing.parts.find(({ name }) => name === partName);

  return part?.details.find(({ name }) => name === detailName)?.path;
}

test('has the same parts and layers in every moment, so an animation changes only paths', () => {
  const start = getNames(drawView(push, 1, 0));

  for (const phase of [0.2, 0.5, 0.8]) {
    expect(getNames(drawView(push, 1, phase))).toEqual(start);
  }
});

test('the toes of a runner never jump from one frame to the next', () => {
  const FRAMES = 200;
  const LARGEST_STEP = 5;
  const soles = Array.from({ length: FRAMES + 1 }, (_, frame) => {
    const path = getDetailPath(drawView(run, 0, frame / FRAMES), 'rightShin', 'sole') ?? '';

    return [...path.matchAll(/[ML](\S+) ([\d.-]+)/g)].map(([, x, y]) => [Number(x), Number(y)] as const);
  });

  for (const [frame, points] of soles.entries()) {
    for (const [index, [x, y]] of points.entries()) {
      const [previousX, previousY] = soles[frame - 1]?.[index] ?? [x, y];
      expect(Math.hypot(x - previousX, y - previousY)).toBeLessThan(LARGEST_STEP);
    }
  }
});

test('never draws a broken path', () => {
  for (const figure of [push, squat]) {
    const text = JSON.stringify([drawView(figure, 0, 0.3), drawView(figure, 1, 0.3)]);

    expect(text).not.toMatch(/NaN|Infinity|undefined/);
  }
});

test('shows a muscle only from the side on which it is', () => {
  const chestOnly = { ...push, areas: ['chest'] as const };
  const fromAbove = { name: 'above', angle: { turn: 0, rise: 90 } } as const;
  const fromBelow = { name: 'above', angle: { turn: 0, rise: -90 } } as const;
  const figure = { ...chestOnly, views: [fromAbove, fromBelow] as const };

  expect(getDetailPath(drawView(figure, 0, 0), 'trunk', 'muscle right 0')).toBe('');
  expect(getDetailPath(drawView(figure, 1, 0), 'trunk', 'muscle right 0')).not.toBe('');
});
