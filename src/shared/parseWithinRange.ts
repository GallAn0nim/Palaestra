const WHOLE_NUMBER = /^\d+$/;

/** Returns undefined for anything but a whole number from `min` to `max`. */
export function parseWithinRange(text: string, min: number, max: number): number | undefined {
  const trimmed = text.trim();

  if (!WHOLE_NUMBER.test(trimmed)) {
    return undefined;
  }

  const number = Number(trimmed);

  return number >= min && number <= max ? number : undefined;
}
