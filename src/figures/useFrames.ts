import { useEffect, useRef } from 'react';

/** Calls `onFrame` before every repaint while it is active and the page is visible. */
export function useFrames(onFrame: () => void, isActive: boolean) {
  const latestOnFrame = useRef(onFrame);

  useEffect(() => {
    latestOnFrame.current = onFrame;
  });

  useEffect(() => {
    if (!isActive) {
      return;
    }

    let request: number | undefined;

    function showFrame() {
      latestOnFrame.current();
      request = requestAnimationFrame(showFrame);
    }

    function followVisibility() {
      if (request !== undefined) {
        cancelAnimationFrame(request);
        request = undefined;
      }

      if (!document.hidden) {
        request = requestAnimationFrame(showFrame);
      }
    }

    followVisibility();
    document.addEventListener('visibilitychange', followVisibility);

    return () => {
      document.removeEventListener('visibilitychange', followVisibility);

      if (request !== undefined) {
        cancelAnimationFrame(request);
      }
    };
  }, [isActive]);
}
