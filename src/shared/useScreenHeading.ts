import { useEffect, useRef } from 'react';

/** Moves the person to the top of a new screen, so that keyboards and screen readers start at its heading. */
export function useScreenHeading() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  return headingRef;
}
