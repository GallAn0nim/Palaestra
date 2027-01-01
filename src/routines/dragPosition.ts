/** A row of the list where it stands before dragging, in the coordinates of the page. */
export type RowBox = { top: number; height: number };

/** Keeps the dragged row inside the list. */
export function limitDistance(rows: readonly RowBox[], start: number, distance: number): number {
  const dragged = rows[start];
  const first = rows[0];
  const last = rows.at(-1);

  if (dragged === undefined || first === undefined || last === undefined) {
    return 0;
  }

  const upwards = first.top - dragged.top;
  const downwards = last.top + last.height - (dragged.top + dragged.height);

  return Math.min(Math.max(distance, upwards), downwards);
}

/** The place, counted from 0, of a row that was moved by the distance. It passes another row at the middle of it. */
export function findPlace(rows: readonly RowBox[], start: number, distance: number): number {
  const dragged = rows[start];

  if (dragged === undefined) {
    return start;
  }

  const top = dragged.top + distance;
  const bottom = top + dragged.height;
  const passed = rows.filter(({ top: otherTop, height }, index) => {
    const middle = otherTop + height / 2;

    return index < start ? middle < top : index > start && middle < bottom;
  });

  return passed.length;
}

/** How far another row moves to make room for the dragged one. */
export function findShift(rows: readonly RowBox[], start: number, place: number, index: number): number {
  const dragged = rows[start];
  const [first, second] = rows;

  if (dragged === undefined || first === undefined || second === undefined) {
    return 0;
  }

  const gap = second.top - (first.top + first.height);
  const room = dragged.height + gap;

  if (index > start && index <= place) {
    return -room;
  }

  return index < start && index >= place ? room : 0;
}
