import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { useWakeLock } from './useWakeLock';

const release = vi.fn(async () => {});
const request = vi.fn(async () => ({ release }));

beforeEach(() => {
  release.mockClear();
  request.mockClear();
  vi.stubGlobal('navigator', { wakeLock: { request } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function changeVisibility(visibility: DocumentVisibilityState) {
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(visibility);
  await act(async () => document.dispatchEvent(new Event('visibilitychange')));
}

test('keeps the screen on while active and releases it on pause', async () => {
  const { rerender, result } = renderHook(({ isActive }) => useWakeLock(isActive), {
    initialProps: { isActive: true },
  });
  await waitFor(() => expect(request).toHaveBeenCalledOnce());
  expect(release).not.toHaveBeenCalled();

  rerender({ isActive: false });
  expect(release).toHaveBeenCalledOnce();
  expect(result.current).toBe(false);
});

test('releases the screen at the end', async () => {
  const { unmount } = renderHook(() => useWakeLock(true));
  await act(async () => {});

  unmount();
  expect(release).toHaveBeenCalledOnce();
});

test('releases a lock that arrives after the end', async () => {
  const { unmount } = renderHook(() => useWakeLock(true));
  unmount();

  await waitFor(() => expect(release).toHaveBeenCalledOnce());
});

test('asks again when the person returns to the page', async () => {
  renderHook(() => useWakeLock(true));
  await changeVisibility('hidden');
  expect(request).toHaveBeenCalledOnce();

  await changeVisibility('visible');
  expect(request).toHaveBeenCalledTimes(2);
});

test('asks for nothing when not active', async () => {
  renderHook(() => useWakeLock(false));
  await changeVisibility('visible');

  expect(request).not.toHaveBeenCalled();
});

test('reports a browser that does not support it', async () => {
  vi.stubGlobal('navigator', {});
  const { result } = renderHook(() => useWakeLock(true));

  await waitFor(() => expect(result.current).toBe(true));
});

test('reports a browser that refuses', async () => {
  request.mockRejectedValueOnce(new DOMException('Low battery', 'NotAllowedError'));
  const { result } = renderHook(() => useWakeLock(true));

  await waitFor(() => expect(result.current).toBe(true));
});
