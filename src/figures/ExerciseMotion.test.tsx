import { act, render, screen } from '@testing-library/react';
import { type ComponentProps } from 'react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import type { MotionClock } from './cycle';
import { prepareFigure } from './drawing/prepareFigure';
import { ExerciseMotion } from './ExerciseMotion';
import { getElbowBend } from './geometry/checks';
import { FIGURES } from './poses';

const RUNNING: MotionClock = { elapsedMilliseconds: 0, measuredAt: 0, isRunning: true };
const PUSH_UP_SECONDS = 4;

beforeEach(() => {
  vi.useFakeTimers({ now: 0 });
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function buildMotion(props: Partial<ComponentProps<typeof ExerciseMotion>>) {
  return (
    <LanguageProvider>
      <ExerciseMotion exerciseId="push" clock={RUNNING} hasAnimations {...props} />
    </LanguageProvider>
  );
}

function pass(seconds: number) {
  act(() => {
    vi.advanceTimersByTime(seconds * 1000);
  });
}

function getTrunks() {
  return screen
    .getAllByRole('img')
    .map((picture) => picture.querySelector('[data-part="trunk"] > path')?.getAttribute('d'));
}

function drawTrunks(phase: number) {
  const { getMoment, views } = prepareFigure(FIGURES.push, 'right');

  return views.map((view) => view.draw(getMoment(phase)).parts.find(({ name }) => name === 'trunk')?.outline);
}

test('both views show the lowest point of a push-up at the same time', () => {
  render(buildMotion({ clock: { ...RUNNING, elapsedMilliseconds: (PUSH_UP_SECONDS / 2) * 1000, isRunning: false } }));

  expect(getTrunks()).toEqual(drawTrunks(0.5));
  expect(getElbowBend(prepareFigure(FIGURES.push, 'right').getMoment(0.5).arms.right)).toBeGreaterThan(85);
});

test('moves with the clock', () => {
  render(buildMotion({}));
  expect(getTrunks()).toEqual(drawTrunks(0));

  pass(1);
  expect(getTrunks()).not.toEqual(drawTrunks(0));
});

test('stops when paused and continues from the same moment', () => {
  const { rerender } = render(buildMotion({}));
  pass(1);
  rerender(buildMotion({ clock: { elapsedMilliseconds: 1000, measuredAt: 1000, isRunning: false } }));
  const paused = getTrunks();
  expect(paused).toEqual(drawTrunks(0.25));
  expect(vi.getTimerCount()).toBe(0);

  pass(10);
  expect(getTrunks()).toEqual(paused);

  rerender(buildMotion({ clock: { elapsedMilliseconds: 1000, measuredAt: 11_000, isRunning: true } }));
  expect(getTrunks()).toEqual(paused);
  pass(0.5);
  expect(getTrunks()).not.toEqual(paused);
});

test('schedules nothing while the page is hidden', () => {
  render(buildMotion({}));
  expect(vi.getTimerCount()).toBe(1);

  const isHidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(vi.getTimerCount()).toBe(0);

  isHidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  expect(vi.getTimerCount()).toBe(1);
});

test('shows the standing and the lowest position of Squats without animations, and nothing moves', () => {
  render(buildMotion({ exerciseId: 'squat', hasAnimations: false }));

  expect(screen.getAllByRole('img').map((picture) => picture.getAttribute('aria-label'))).toEqual([
    'Squats: from the side, start',
    'Squats: from the side, end',
    'Squats: from the front, at an angle, start',
    'Squats: from the front, at an angle, end',
  ]);
  const [start, end] = getTrunks();
  expect(start).not.toBe(end);
  expect(vi.getTimerCount()).toBe(0);
});

test('a hold is still and names the exercise and the view', () => {
  render(buildMotion({ exerciseId: 'hang' }));

  expect(screen.getAllByRole('img')).toHaveLength(2);
  expect(screen.getByRole('img', { name: 'Bar Hang: from the front' })).toBeVisible();
  expect(screen.getByRole('img', { name: 'Bar Hang: from the side' })).toBeVisible();
  expect(screen.getByText('Firm grip and level shoulders.')).toBeVisible();
  expect(vi.getTimerCount()).toBe(0);
});

test('describes the pictures in Polish', () => {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['pl']);
  render(buildMotion({ exerciseId: 'hang', isNext: true }));

  expect(screen.getByRole('img', { name: 'Następne: Zwis na drążku: z przodu' })).toBeVisible();
  expect(screen.getByText('Następne ćwiczenie')).toBeVisible();
});
