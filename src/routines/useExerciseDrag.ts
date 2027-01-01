import { type PointerEvent, type RefObject, useEffect, useRef, useState } from 'react';
import type { ExerciseId } from '@/exercises/exercises';
import { findPlace, findShift, limitDistance, type RowBox } from './dragPosition';

/** Within this distance from the upper or lower edge of the window, the page scrolls. */
const SCROLL_ZONE_PIXELS = 72;
/** A finger that holds a handle near the edge without moving must not scroll the page. */
const SCROLL_START_PIXELS = 8;
const SCROLL_PIXELS_PER_SECOND = 480;
const MILLISECONDS_PER_SECOND = 1000;

type Drag = {
  exerciseIds: readonly ExerciseId[];
  start: number;
  rows: readonly RowBox[];
  /** In the coordinates of the page, so that scrolling counts as dragging. */
  startY: number;
  distance: number;
};

/**
 * Lets the person drag the rows of the list by a handle.
 * The order changes when the row is dropped; Escape, or an interrupted touch, leaves it as it was.
 */
export function useExerciseDrag(
  listRef: RefObject<HTMLElement | null>,
  exerciseIds: readonly ExerciseId[],
  onDrop: (id: ExerciseId, place: number) => void,
) {
  const [started, setStarted] = useState<Drag>();
  const pointerYRef = useRef(0);
  // A routine changed in another tab ends the dragging, because the rows are no longer where they were.
  const drag = started?.exerciseIds === exerciseIds ? started : undefined;
  const isDragging = drag !== undefined;

  useEffect(() => {
    if (!isDragging) {
      return undefined;
    }

    function followScrolling() {
      setStarted((current) => current && { ...current, distance: getDistance(current, pointerYRef.current) });
    }

    function cancelWithEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setStarted(undefined);
      }
    }

    const stopScrolling = scrollAtEdges(() => pointerYRef.current);
    window.addEventListener('scroll', followScrolling);
    window.addEventListener('keydown', cancelWithEscape);

    return () => {
      stopScrolling();
      window.removeEventListener('scroll', followScrolling);
      window.removeEventListener('keydown', cancelWithEscape);
    };
  }, [isDragging]);

  function startDragging(event: PointerEvent<HTMLElement>, start: number) {
    if (!event.isPrimary || event.button !== 0 || listRef.current === null) {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    pointerYRef.current = event.clientY;
    setStarted({
      exerciseIds,
      start,
      rows: [...listRef.current.children].map(measureRow),
      startY: event.clientY + window.scrollY,
      distance: 0,
    });
  }

  function followPointer(event: PointerEvent<HTMLElement>) {
    if (drag !== undefined && event.isPrimary) {
      pointerYRef.current = event.clientY;
      setStarted({ ...drag, distance: getDistance(drag, event.clientY) });
    }
  }

  function drop(event: PointerEvent<HTMLElement>) {
    if (drag === undefined || !event.isPrimary) {
      return;
    }

    const place = findPlace(drag.rows, drag.start, getDistance(drag, event.clientY));
    const id = exerciseIds[drag.start];
    setStarted(undefined);

    if (id !== undefined && place !== drag.start) {
      onDrop(id, place);
    }
  }

  return {
    draggedIndex: drag?.start,
    /** How far a row stands from its place, in pixels. Undefined while no row is dragged. */
    getShift(index: number): number | undefined {
      if (drag === undefined) {
        return undefined;
      }

      return index === drag.start
        ? drag.distance
        : findShift(drag.rows, drag.start, findPlace(drag.rows, drag.start, drag.distance), index);
    },
    getHandleEvents: (index: number) => ({
      onPointerDown: (event: PointerEvent<HTMLElement>) => startDragging(event, index),
      onPointerMove: followPointer,
      onPointerUp: drop,
      onPointerCancel: () => setStarted(undefined),
    }),
  };
}

function getDistance({ rows, start, startY }: Drag, pointerY: number): number {
  return limitDistance(rows, start, pointerY + window.scrollY - startY);
}

function measureRow(row: Element): RowBox {
  const { top, height } = row.getBoundingClientRect();

  return { top: top + window.scrollY, height };
}

/**
 * Scrolls the page while the pointer, moved towards the upper or lower edge, is near it.
 * Returns a function that stops it.
 */
function scrollAtEdges(getPointerY: () => number): () => void {
  const startY = getPointerY();
  let previousTime = performance.now();
  let frame = requestAnimationFrame(scroll);

  function scroll(time: number) {
    const pixels = ((time - previousTime) / MILLISECONDS_PER_SECOND) * SCROLL_PIXELS_PER_SECOND;
    const pointerY = getPointerY();
    previousTime = time;

    if (pointerY < Math.min(SCROLL_ZONE_PIXELS, startY - SCROLL_START_PIXELS)) {
      window.scrollBy(0, -pixels);
    } else if (pointerY > Math.max(window.innerHeight - SCROLL_ZONE_PIXELS, startY + SCROLL_START_PIXELS)) {
      window.scrollBy(0, pixels);
    }

    frame = requestAnimationFrame(scroll);
  }

  return () => cancelAnimationFrame(frame);
}
