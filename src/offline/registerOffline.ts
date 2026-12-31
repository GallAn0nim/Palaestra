import { registerSW } from 'virtual:pwa-register';

/** Stores the application for use without a connection. Without this support it works from the network. */
export function registerOffline() {
  registerSW({
    onRegisterError: (error) => console.warn('The application will not work offline.', error),
  });
}
