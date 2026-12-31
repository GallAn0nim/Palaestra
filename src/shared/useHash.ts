import { useSyncExternalStore } from 'react';

/** The part of the address after the page name, which chooses the view. */
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}

/** Adds an entry to the browser history, so Back returns to the earlier view. */
export function openHash(hash: string): void {
  window.location.hash = hash;
}

export function replaceHash(hash: string): void {
  window.history.replaceState(window.history.state, '', hash);
  // The browser reports only changes that add an entry.
  window.dispatchEvent(new HashChangeEvent('hashchange'));
}

function subscribe(listener: () => void): () => void {
  window.addEventListener('hashchange', listener);

  return () => window.removeEventListener('hashchange', listener);
}
