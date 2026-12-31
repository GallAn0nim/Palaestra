/** Centimetres. The figure faces +x, +y is up and +z is on its right. */
export type Vector = readonly [x: number, y: number, z: number];

export function add(a: Vector, b: Vector): Vector {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function subtract(a: Vector, b: Vector): Vector {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function scale(vector: Vector, factor: number): Vector {
  return [vector[0] * factor, vector[1] * factor, vector[2] * factor];
}

/** Goes from `start` by `distance` along `direction`. */
export function move(start: Vector, direction: Vector, distance: number): Vector {
  return add(start, scale(direction, distance));
}

export function dot(a: Vector, b: Vector): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function cross(a: Vector, b: Vector): Vector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function getLength(vector: Vector): number {
  return Math.hypot(...vector);
}

export function getDistance(a: Vector, b: Vector): number {
  return getLength(subtract(a, b));
}

export function normalize(vector: Vector): Vector {
  return scale(vector, 1 / (getLength(vector) || 1));
}

export function mix(a: Vector, b: Vector, share: number): Vector {
  return move(a, subtract(b, a), share);
}

/** The part of `vector` that is square to `axis`, as a direction. */
export function squareTo(axis: Vector, vector: Vector): Vector {
  return normalize(move(vector, axis, -dot(vector, axis)));
}

export function getAngle(a: Vector, b: Vector): number {
  const cosine = dot(normalize(a), normalize(b));

  return (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
}
