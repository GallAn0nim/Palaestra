import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { type ExerciseId, EXERCISES } from '@/exercises/exercises';
import { readSnapshot } from '@/history/sessionSnapshot';
import { getAllWorkouts } from '@/history/workoutStore';
import { LanguageProvider } from '@/i18n/LanguageProvider';
import { applyDefaults } from '@/settings/settings';
import { buildStages } from './buildStages';
import { SessionPage } from './SessionPage';
import { startSession } from './sessionReducer';
import { TICK_MILLISECONDS } from './settings';
import { playSignal } from './sounds';

vi.mock('./sounds');

const SESSION_ID = 'a3bb189e-8bf9-4f1c-9d5a-6f0f1b2c3d4e';

const onClose = vi.fn();
const onChangeSounds = vi.fn();

/** A whole session renders hundreds of ticks, which takes over 5 seconds on a slow CI machine. */
const FULL_SESSION_TIMEOUT_MILLISECONDS = 15_000;

beforeEach(() => {
  // The database of the tests works with setImmediate, so that one stays real.
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] });
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en']);
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function openSession(ids: ExerciseId[], { preparationSeconds = 0, hasSounds = true, hasAnimations = false } = {}) {
  const exercises = EXERCISES.filter(({ id }) => ids.includes(id));
  render(
    <LanguageProvider>
      <SessionPage
        initialState={startSession(
          SESSION_ID,
          buildStages(exercises, applyDefaults({ preparationSeconds }, false)),
          Date.now(),
        )}
        hasSounds={hasSounds}
        hasAnimations={hasAnimations}
        hasWeeklyTargets
        onChangeSounds={onChangeSounds}
        onClose={onClose}
      />
    </LanguageProvider>,
  );
}

/** Renders after every tick, as a browser does. */
function pass(seconds: number) {
  for (let ticks = 0; ticks < (seconds * 1000) / TICK_MILLISECONDS; ticks++) {
    act(() => {
      vi.advanceTimersByTime(TICK_MILLISECONDS);
    });
  }
}

function press(name: string) {
  fireEvent.click(screen.getByRole('button', { name }));
}

function getTitle() {
  return screen.getByRole('heading', { level: 1 }).textContent;
}

function getClock() {
  return screen.getByRole('timer').textContent;
}

test('shows the set, the stage and the remaining exercises', () => {
  openSession(['push', 'row', 'squat', 'hollow', 'hang']);
  pass(30);
  press('End set');
  expect(getTitle()).toBe('Rest');
  expect(screen.getByText('Next: Push-ups · Set 2 of 3')).toBeVisible();
  expect(screen.getByText('Next stage: 2 of 15')).toBeVisible();

  press('Skip countdown');
  expect(getTitle()).toBe('Push-ups');
  expect(screen.getByText('Set 2 of 3')).toBeVisible();
  expect(screen.getByText('Stage 2 of 15')).toBeVisible();
  expect(screen.getByRole('progressbar')).toHaveValue(1);
  expect(screen.getByText('Keep your body in one line from head to heels.')).toBeVisible();

  const remaining = within(screen.getByRole('region', { name: 'Remaining exercises' })).getAllByRole('listitem');
  expect(remaining.map((item) => item.textContent)).toEqual([
    'Push-ups2 sets',
    'Door Frame Rows3 sets',
    'Squats3 sets',
    'Hollow Hold3 sets',
    'Bar Hang3 sets',
  ]);
});

test('asks to change sides', () => {
  openSession(['couch']);
  expect(screen.getByText('Left side')).toBeVisible();
  pass(50);

  expect(getTitle()).toBe('Change sides');
  expect(screen.getByText('Next: Couch Stretch · Right side')).toBeVisible();
});

test('shows the current guided repetition', () => {
  openSession(['cat']);
  pass(13);

  expect(screen.getByText('Repetition 3 of 8')).toBeVisible();
  expect(getClock()).toBe('00:35');
});

test('pauses and resumes with the Space key and a button', () => {
  openSession(['dog']);
  pass(20);
  fireEvent.keyDown(document.body, { code: 'Space' });
  pass(120);
  expect(getClock()).toBe('00:30');
  expect(screen.getByRole('button', { name: 'End stage' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Skip stage' })).toBeDisabled();

  press('Resume');
  pass(1);
  expect(getClock()).toBe('00:29');
});

test('Space pauses the rest after the set was ended with a click', () => {
  openSession(['push']);
  screen.getByRole('button', { name: 'End set' }).focus();
  press('End set');

  const heading = screen.getByRole('heading', { level: 1, name: 'Rest' });
  expect(heading).toHaveFocus();

  fireEvent.keyDown(heading, { code: 'Space' });
  expect(screen.getByRole('button', { name: 'Resume' })).toBeVisible();
});

test('Space on a button does not pause', () => {
  openSession(['dog']);
  fireEvent.keyDown(screen.getByRole('button', { name: 'Skip stage' }), { code: 'Space' });

  expect(screen.getByRole('button', { name: 'Pause' })).toBeVisible();
});

test('goes on from the same second after a change of mind', () => {
  openSession(['dog']);
  pass(20);
  press('End');
  pass(60);
  fireEvent.keyDown(document.body, { code: 'Space' });
  press('Continue');
  pass(1);

  expect(getClock()).toBe('00:29');
});

test('stays paused after a change of mind when it was paused before', () => {
  openSession(['dog']);
  pass(20);
  press('Pause');
  press('End');
  press('Continue');
  pass(10);

  expect(getClock()).toBe('00:30');
  expect(screen.getByRole('button', { name: 'Resume' })).toBeVisible();
});

test('shows an early end in the summary', () => {
  openSession(['push', 'row', 'squat', 'hollow', 'hang']);

  for (let done = 0; done < 4; done++) {
    press('End set');
    press('Skip countdown');
  }

  press('End');
  press('End workout');
  expect(getTitle()).toBe('Session ended early');
  expect(screen.getByText('4 of 15')).toBeVisible();
});

test(
  'shows the time with breaks and the skipped stages after a full session',
  { timeout: FULL_SESSION_TIMEOUT_MILLISECONDS },
  async () => {
    openSession(['push']);
    pass(10);
    press('End set');
    pass(90);
    pass(10);
    press('Skip stage');
    pass(90);
    pass(10);
    press('End set');

    expect(getTitle()).toBe('Well done!');
    expect(screen.getByText('3 min 30 s')).toBeVisible();
    expect(screen.getByText('2 of 3')).toBeVisible();
    expect(screen.getByText('Stages skipped').nextElementSibling).toHaveTextContent('1');

    await vi.waitFor(() => expect(screen.getByText('The workout is saved on this device.')).toBeVisible());
    press('Back to the plan');
    expect(onClose).toHaveBeenCalledOnce();
  },
);

test('signals the last three seconds of a countdown and the change of stage', () => {
  openSession(['dog', 'deep']);
  pass(46);
  expect(playSignal).not.toHaveBeenCalled();

  pass(3.5);
  expect(vi.mocked(playSignal).mock.calls.flat()).toEqual(['countdown', 'countdown', 'countdown']);

  pass(0.5);
  expect(playSignal).toHaveBeenLastCalledWith('stageStart');
  expect(playSignal).toHaveBeenCalledTimes(4);
});

test('is silent with sounds off, and they can be turned on', () => {
  openSession(['dog', 'deep'], { hasSounds: false });
  pass(50);
  expect(playSignal).not.toHaveBeenCalled();

  press('Turn sounds on');
  expect(onChangeSounds).toHaveBeenCalledWith(true);
});

test('says once that the screen may turn off when the browser cannot keep it on', async () => {
  openSession(['dog', 'deep']);
  await act(async () => {});
  expect(screen.getByText(/screen may turn off/)).toBeVisible();

  press('Close notice');
  pass(60);
  await act(async () => {});
  expect(screen.queryByText(/screen may turn off/)).not.toBeInTheDocument();
});

test('waits, paused, at the next stage after a run that ended while the phone was locked', () => {
  openSession(['run', 'walk']);
  vi.setSystemTime(Date.now() + 35 * 60 * 1000);
  fireEvent(document, new Event('visibilitychange'));

  expect(screen.getByText('Next: Walk or Treadmill')).toBeVisible();
  expect(screen.getByRole('button', { name: 'Resume' })).toBeVisible();
});

function getPictureNames() {
  return screen.getAllByRole('img').map((picture) => picture.getAttribute('aria-label'));
}

function getTrunk() {
  return screen.getAllByRole('img')[0]?.querySelector('[data-part="trunk"] > path')?.getAttribute('d');
}

test('shows the next exercise during a break and marks it', () => {
  openSession(['push', 'squat'], { hasAnimations: true });
  press('Skip stage');
  press('Skip countdown');
  press('Skip stage');
  press('Skip countdown');
  expect(screen.queryByText('Next exercise')).not.toBeInTheDocument();
  press('End set');

  expect(getTitle()).toBe('Rest');
  expect(screen.getByText('Next exercise')).toBeVisible();
  expect(getPictureNames()).toEqual(['Next: Squats: from the side', 'Next: Squats: from the front, at an angle']);
});

test('keeps the question and the buttons above the picture of the next exercise', async () => {
  openSession(['push']);
  await readHistory();
  press('End set');
  const [picture] = screen.getAllByRole('img');
  const skip = screen.getByRole('button', { name: 'Skip countdown' });

  expect(picture && skip.compareDocumentPosition(picture)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

test('starts the animation again with every repetition and stops it during a pause', () => {
  openSession(['cat'], { hasAnimations: true });
  const start = getTrunk();
  pass(3);
  expect(getTrunk()).not.toBe(start);
  pass(9);
  expect(screen.getByText('Repetition 3 of 8')).toBeVisible();
  expect(getTrunk()).toBe(start);

  pass(2);
  press('Pause');
  const paused = getTrunk();
  pass(5);
  expect(getTrunk()).toBe(paused);
  press('Resume');
  expect(getTrunk()).toBe(paused);
});

test('shows the side that is being trained', () => {
  openSession(['couch']);
  const left = getTrunk();
  press('End stage');
  press('Skip countdown');

  expect(screen.getByText('Right side')).toBeVisible();
  expect(getTrunk()).not.toBe(left);
});

/** The database answers in order, so after two more readings the page has received and shown its history. */
async function readHistory() {
  await act(async () => {
    await getAllWorkouts();
    await getAllWorkouts();
  });
}

test('asks for the repetitions during the rest, which goes on unchanged', async () => {
  openSession(['push']);
  await readHistory();
  pass(30);
  press('End set');
  expect(screen.getByRole('group', { name: 'How many repetitions? Push-ups · Set 1 of 3' })).toBeVisible();
  pass(10);
  press('12');
  expect(getClock()).toBe('01:20');
  pass(10);
  expect(getClock()).toBe('01:10');
  expect(readSnapshot()?.finishedStages[0]?.reps).toBe(12);

  press('Skip countdown');
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
  press('End set');
  expect(screen.getByRole('button', { name: '12 last' })).toHaveAttribute('aria-pressed', 'false');
});

test('starts the next set without an answer', async () => {
  openSession(['push']);
  await readHistory();
  press('End set');
  pass(90);

  expect(screen.getByText('Set 2 of 3')).toBeVisible();
  expect(readSnapshot()?.finishedStages[0]?.reps).toBeUndefined();
});

test('does not ask for repetitions after a hold', async () => {
  openSession(['hollow']);
  await readHistory();
  press('End set');

  expect(getTitle()).toBe('Rest');
  expect(screen.queryByRole('group')).not.toBeInTheDocument();
});

test('Space on the list of counts does not pause', async () => {
  openSession(['push']);
  await readHistory();
  press('End set');
  fireEvent.keyDown(screen.getByRole('combobox', { name: 'Other count' }), { code: 'Space' });

  expect(screen.getByRole('button', { name: 'Pause' })).toBeVisible();
});

test('makes the rest longer and keeps the added time', () => {
  openSession(['push']);
  press('End set');
  pass(70);
  expect(getClock()).toBe('00:20');

  const longer = screen.getByRole('button', { name: '+30 s of break' });
  longer.focus();
  press('+30 s of break');
  expect(getClock()).toBe('00:50');
  expect(longer).toHaveFocus();
  expect(readSnapshot()?.stages[1]).toMatchObject({ kind: 'break', seconds: 120 });
});

test('does not make a paused rest longer', () => {
  openSession(['push']);
  press('End set');
  press('Pause');

  expect(screen.getByRole('button', { name: '+30 s of break' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Skip countdown' })).toBeDisabled();
});

test('offers more time only in breaks', () => {
  openSession(['push'], { preparationSeconds: 10 });
  expect(screen.queryByRole('button', { name: /30 s/ })).not.toBeInTheDocument();

  press('Skip countdown');
  expect(screen.queryByRole('button', { name: /30 s/ })).not.toBeInTheDocument();
});

test.each(['+30 s of break', 'Skip countdown'])(
  'keeps the focus on the page when the break ends with the focus on "%s"',
  (name) => {
    openSession(['couch']);
    press('End stage');
    screen.getByRole('button', { name }).focus();
    pass(8);

    expect(screen.getByRole('heading', { level: 1, name: 'Couch Stretch' })).toHaveFocus();
  },
);
