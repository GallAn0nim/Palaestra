import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { buildRoutine } from '@/routines/fixtures/buildRoutine';
import { getRoutineExercises, type Routine } from '@/routines/routine';
import { RoutineChoice } from './RoutineChoice';
import { toggleExercise } from './selection';

const monday = buildRoutine();
const friday = buildRoutine({ id: '6c1d7a4f-3a1f-4a68-8e1d-2b3c4d5e6f70', name: 'Friday', exerciseIds: ['run'] });
const onChoose = vi.fn();

beforeEach(() => {
  onChoose.mockReset();
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function showChoice(routines: Routine[], chosenRoutine?: Routine, selected = getRoutineExercises(monday)) {
  render(
    <LanguageProvider>
      <RoutineChoice
        routines={routines}
        chosenRoutine={chosenRoutine}
        selected={selected}
        onChoose={onChoose}
        onEndChoice={() => {}}
      />
    </LanguageProvider>,
  );
}

test('leads to the routines when there are none', () => {
  showChoice([]);

  expect(screen.getByRole('link', { name: 'Add the first routine' })).toHaveAttribute('href', '#/routines');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

test('marks the chosen routine and reports another choice', async () => {
  showChoice([monday, friday], monday);
  expect(screen.getByRole('button', { name: 'Monday' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Friday' })).toHaveAttribute('aria-pressed', 'false');

  await userEvent.click(screen.getByRole('button', { name: 'Friday' }));
  expect(onChoose).toHaveBeenCalledExactlyOnceWith(friday);
});

test.each([
  { name: 'an exercise less', selected: toggleExercise('squat', getRoutineExercises(monday)) },
  { name: 'an exercise more', selected: toggleExercise('cat', getRoutineExercises(monday)) },
])('says that the routine was changed for this session with $name', ({ selected }) => {
  showChoice([monday], monday, selected);

  expect(screen.getByText('Monday was changed for this session.')).toBeVisible();
});

test('does not say that an unchanged routine was changed', () => {
  showChoice([monday], monday);

  expect(screen.queryByText(/was changed/)).not.toBeInTheDocument();
});
