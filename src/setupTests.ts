import '@testing-library/jest-dom/vitest';
import 'fake-indexeddb/auto';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';

// jsdom has no modal dialogs. This stand-in only opens and closes; focus and Escape are tested in real browsers.
HTMLDialogElement.prototype.showModal = function showModal() {
  this.open = true;
};

HTMLDialogElement.prototype.close = function close() {
  if (!this.open) {
    return;
  }

  this.open = false;
  queueMicrotask(() => this.dispatchEvent(new Event('close')));
};

// jsdom does not implement media queries.
window.matchMedia = (query) => Object.assign(new EventTarget(), { matches: false, media: query }) as MediaQueryList;

beforeEach(() => {
  localStorage.clear();
  // What is kept in memory is read again, as after clearing the storage in another tab.
  window.dispatchEvent(new StorageEvent('storage'));
});

// jsdom has no layout, so there is nothing to scroll.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

afterEach(cleanup);
