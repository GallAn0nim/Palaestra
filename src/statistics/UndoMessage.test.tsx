import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { buildPushUps } from '@/history/fixtures/buildWorkout';
import { saveWorkout } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { UndoMessage } from './UndoMessage';

vi.mock('@/history/workoutStore');

const workout = buildPushUps('2027-01-12', [14, undefined, 8]);

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function openMessage() {
  const onClose = vi.fn();
  render(
    <LanguageProvider>
      <UndoMessage workout={workout} onClose={onClose} />
    </LanguageProvider>,
  );

  return onClose;
}

async function undo() {
  await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Undo' })));
}

test('offers to undo for at least 10 seconds, and not forever', () => {
  const onClose = openMessage();
  expect(screen.getByText('Workout deleted: January 12, 2027.')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Undo' })).toHaveFocus();

  act(() => vi.advanceTimersByTime(10_000));
  expect(onClose).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(10_000));
  expect(onClose).toHaveBeenCalledOnce();
});

test('saves the same workout again', async () => {
  const onClose = openMessage();
  await undo();

  expect(saveWorkout).toHaveBeenCalledExactlyOnceWith(workout);
  expect(onClose).toHaveBeenCalledOnce();
});

test('stays and says so when the workout cannot be brought back', async () => {
  vi.mocked(saveWorkout).mockRejectedValueOnce(new DOMException('No space left', 'QuotaExceededError'));
  const onClose = openMessage();
  await undo();
  act(() => vi.advanceTimersByTime(60_000));

  expect(screen.getByText(/did not bring the workout back/)).toBeVisible();
  expect(onClose).not.toHaveBeenCalled();
  await undo();
  expect(onClose).toHaveBeenCalledOnce();
});
