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

/** Returns false when the browser refuses; `isStorageAvailable` lets the interface say so. */
export function writeStorage(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(KEY_PREFIX + key, JSON.stringify(value));

    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string): void {
  try {
    localStorage.removeItem(KEY_PREFIX + key);
  } catch {
    return;
  }
}

export function isStorageAvailable(): boolean {
  const key = `${KEY_PREFIX}check`;

  try {
    localStorage.setItem(key, '');
    localStorage.removeItem(key);

    return true;
  } catch {
    return false;
  }
}

/** Calls the listener when another tab changes the value or clears the whole storage. */
export function listenToOtherTabs(key: string, listener: () => void): void {
  window.addEventListener('storage', (event) => {
    if (event.key === KEY_PREFIX + key || event.key === null) {
      listener();
    }
  });
}
