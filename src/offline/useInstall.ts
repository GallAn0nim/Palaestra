import { useSyncExternalStore } from 'react';

type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPromptEvent;
  }
}

/** `opened` is the installed application itself, `added` the browser window it was just installed from. */
export type InstallState = 'opened' | 'added' | 'promptReady' | 'appleInstructions' | 'generalInstructions';

let installPrompt: InstallPromptEvent | undefined;
let isAdded = false;
const listeners = new Set<() => void>();

/** Has to run when the page loads, because the browser reports only once that it can install the application. */
export function watchInstalling() {
  window.addEventListener('beforeinstallprompt', (event) => {
    // The application offers installing in the settings, so the browser does not show its own banner.
    event.preventDefault();
    installPrompt = event;
    isAdded = false;
    notifyListeners();
  });
  window.addEventListener('appinstalled', () => {
    isAdded = true;
    notifyListeners();
  });
}

export function useInstall(): InstallState {
  return useSyncExternalStore(subscribe, getInstallState);
}

/** Opens the browser's install window. The browser allows it once, and afterwards the instructions are shown. */
export async function openInstallPrompt(): Promise<void> {
  try {
    await installPrompt?.prompt();
  } catch (error) {
    console.warn('The browser did not open its install window.', error);
  }

  installPrompt = undefined;
  notifyListeners();
}

function getInstallState(): InstallState {
  if (window.matchMedia('(display-mode: standalone)').matches) {
    return 'opened';
  }

  if (isAdded) {
    return 'added';
  }

  if (installPrompt !== undefined) {
    return 'promptReady';
  }

  return isAppleMobile() ? 'appleInstructions' : 'generalInstructions';
}

function isAppleMobile(): boolean {
  // An iPad introduces itself as a Mac, but no Mac has a touch screen.
  const isIPad = navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;

  return isIPad || /iPhone|iPad|iPod/.test(navigator.userAgent);
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}
