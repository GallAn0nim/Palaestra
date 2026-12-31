import { useEffect, useReducer, useRef } from 'react';
import { writeSnapshot } from '@/history/sessionSnapshot';
import { getPlannedSeconds } from './buildStages';
import {
  getCurrentStage,
  getElapsedSeconds,
  type TimedEvent,
  sessionReducer,
  type SessionState,
} from './sessionReducer';
import { COUNTDOWN_SIGNAL_SECONDS, TICK_MILLISECONDS } from './settings';
import { playSignal } from './sounds';

export function useSession(initialState: SessionState, hasSounds: boolean) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);
  const remainingSeconds = getRemainingSeconds(state);
  const isRunning = state.status === 'running';

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const tick = () => dispatch({ type: 'tick', now: Date.now() });
    const interval = setInterval(tick, TICK_MILLISECONDS);
    // A hidden page ticks rarely, so the time is checked as soon as the person is back.
    document.addEventListener('visibilitychange', tick);

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [isRunning]);

  useSnapshot(state);

  useSignals(state, remainingSeconds, hasSounds);

  return {
    state,
    remainingSeconds,
    send: (type: TimedEvent['type']) => dispatch({ type, now: Date.now() }),
    recordReps: (stageIndex: number, reps: number | undefined) => dispatch({ type: 'recordReps', stageIndex, reps }),
  };
}

/** Writes only when a stage is over or an answer changes, not on every tick. */
function useSnapshot(state: SessionState) {
  const { id, startedAt, date, stages, finishedStages, finishedMilliseconds, wasEndedEarly } = state;

  useEffect(() => {
    writeSnapshot({ id, startedAt, date, stages, finishedStages, finishedMilliseconds, wasEndedEarly });
  }, [id, startedAt, date, stages, finishedStages, finishedMilliseconds, wasEndedEarly]);
}

function useSignals(state: SessionState, remainingSeconds: number | undefined, hasSounds: boolean) {
  const stageIndex = state.finishedStages.length;
  const signalledStageIndex = useRef(stageIndex);
  const isFinished = state.status === 'finished';

  useEffect(() => {
    const hasStageChanged = signalledStageIndex.current !== stageIndex;
    signalledStageIndex.current = stageIndex;

    if (!hasSounds) {
      return;
    }

    if (isFinished) {
      playSignal('finish');
    } else if (hasStageChanged) {
      playSignal('stageStart');
    } else if (remainingSeconds !== undefined && remainingSeconds <= COUNTDOWN_SIGNAL_SECONDS) {
      playSignal('countdown');
    }
  }, [stageIndex, remainingSeconds, isFinished, hasSounds]);
}

/** Returns undefined when the current stage has no planned end. */
function getRemainingSeconds(state: SessionState): number | undefined {
  const stage = getCurrentStage(state);
  const plannedSeconds = stage && getPlannedSeconds(stage);

  return plannedSeconds === undefined ? undefined : Math.ceil(plannedSeconds - getElapsedSeconds(state));
}
