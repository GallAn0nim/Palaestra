import { useEffect, useState } from 'react';

/** Keeps the screen on while `isActive`. Returns true when the browser cannot do it. */
export function useWakeLock(isActive: boolean): boolean {
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!isActive) {
      return;
    }

    let isStillNeeded = true;
    let wakeLock: WakeLockSentinel | undefined;

    async function keepScreenOn() {
      if (document.visibilityState !== 'visible') {
        return;
      }

      try {
        // Older browsers have no `wakeLock`, which ends in the same `catch` as a refusal.
        const newLock = await navigator.wakeLock.request('screen');

        if (isStillNeeded) {
          wakeLock = newLock;
        } else {
          await newLock.release();
        }
      } catch {
        setHasFailed(true);
      }
    }

    void keepScreenOn();
    // The browser drops the lock whenever the page is hidden.
    document.addEventListener('visibilitychange', keepScreenOn);

    return () => {
      isStillNeeded = false;
      document.removeEventListener('visibilitychange', keepScreenOn);
      void wakeLock?.release();
    };
  }, [isActive]);

  return hasFailed;
}
