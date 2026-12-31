const KEY_PREFIX = 'palaestra:';

/** Returns undefined when the value is missing or unreadable, or when the browser refuses access. */
export function readStorage(key: string): unknown {
  try {
    const text = localStorage.getItem(KEY_PREFIX + key);

    return text === null ? undefined : JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Returns false when the browser refused to store the value. */
export function writeStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));

    return true;
  } catch {
    return false;
  }
}
