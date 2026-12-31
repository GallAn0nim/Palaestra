import { registerSW } from 'virtual:pwa-register';

/** `active` means that another window already switched to the new version, so this one only has to be reloaded. */
let newVersion: 'none' | 'waiting' | 'active' = 'none';
let isSwitching = false;
let activateNewVersion: (() => Promise<void>) | undefined;
const listeners = new Set<() => void>();

/** Stores the application for use without a connection. Without this support it works from the network. */
export function registerOffline() {
  watchActivation();
  activateNewVersion = registerSW({
    onNeedRefresh: () => offerNewVersion('waiting'),
    // By default every open window would be reloaded, also one with a running session.
    onNeedReload: () => {},
    onRegisterError: (error) => console.warn('The application will not work offline.', error),
  });
}

export function hasNewVersion(): boolean {
  return newVersion !== 'none';
}

export function subscribeToNewVersion(listener: () => void): () => void {
  listeners.add(listener);

  return () => listeners.delete(listener);
}

/** Reloads this window in the new version. Other windows stay as they are until they agree too. */
export function switchToNewVersion() {
  if (newVersion === 'active') {
    window.location.reload();

    return;
  }

  isSwitching = true;
  void activateNewVersion?.();
}

/** Another window can activate the new version before this one learns that it was waiting. */
function watchActivation() {
  if (!('serviceWorker' in navigator)) {
    return;
  }

  let isFirstVersion = navigator.serviceWorker.controller === null;

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (isSwitching) {
      window.location.reload();
    } else if (!isFirstVersion || hasNewVersion()) {
      offerNewVersion('active');
    }

    isFirstVersion = false;
  });
}

function offerNewVersion(state: 'waiting' | 'active') {
  newVersion = state;
  listeners.forEach((listener) => listener());
}
