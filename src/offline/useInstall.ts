import { useSyncExternalStore } from 'react';

type InstallPromptEvent = Event & { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> };

declare global {
  interface WindowEventMap {
    beforeinstallprompt: InstallPromptEvent;
  }
}

/** `opened` is the installed application itself; `adding` and `added` concern the window it is installed from. */
export type InstallState = 'opened' | 'adding' | 'added' | 'promptReady' | 'appleInstructions' | 'generalInstructions';

let installPrompt: InstallPromptEvent | undefined;
let addingState: 'none' | 'adding' | 'added' = 'none';
const listeners = new Set<() => void>();

/** Has to run when the page loads, because the browser reports only once that it can install the application. */
export function watchInstalling() {
  window.addEventListener('beforeinstallprompt', (event) => {
    // The application offers installing in the settings, so the browser does not show its own banner.
    event.preventDefault();
    installPrompt = event;
    addingState = 'none';
    notifyListeners();
  });
  window.addEventListener('appinstalled', () => {
    addingState = 'added';
    notifyListeners();
  });
}

export function useInstall(): InstallState {
  return useSyncExternalStore(subscribe, getInstallState);
}

/** Opens the browser's install window. The browser allows it once, and after a refusal the instructions are shown. */
export async function openInstallPrompt(): Promise<void> {
  try {
    const answer = await installPrompt?.prompt();

    // The browser can report the finished installation before it gives the answer.
    if (answer?.outcome === 'accepted' && addingState === 'none') {
      addingState = 'adding';
    }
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

  if (addingState !== 'none') {
    return addingState;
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
