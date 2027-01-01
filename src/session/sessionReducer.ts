import { isCountedInReps } from '@/exercises/exercises';
import { formatLocalDate } from '@/shared/formatLocalDate';
import { getPlannedSeconds, isExerciseStage } from './buildStages';
import { BREAK_EXTENSION_SECONDS, LATE_COUNTDOWN_SECONDS } from './settings';
import type { ExerciseStage, Stage } from './types';

const MILLISECONDS_PER_SECOND = 1000;

/** A stage that is over. */
export type FinishedStage = {
  outcome: 'done' | 'skipped';
  milliseconds: number;
  reps?: number;
};

/** `now` is always the wall clock, `Date.now()`, so a sleeping phone does not stretch a timer. */
export type TimedEvent = {
  type: 'tick' | 'complete' | 'skip' | 'extendBreak' | 'pause' | 'resume' | 'end';
  now: number;
};

/** Answers for a stage that is over; `undefined` clears the answer. */
type RecordRepsEvent = { type: 'recordReps'; stageIndex: number; reps: number | undefined };

export type SessionEvent = TimedEvent | RecordRepsEvent;

export type SessionState = {
  /** Becomes the id of the saved workout, so one session never gives two workouts. */
  id: string;
  startedAt: number;
  /** The calendar day, YYYY-MM-DD, on which the session started where the device was at that moment. */
  date: string;
  status: 'running' | 'paused' | 'finished';
  stages: readonly Stage[];
  /** One entry for every stage that is over, breaks included. */
  finishedStages: readonly FinishedStage[];
  /** Time of the current stage without pauses, up to `measuredAt`. */
  stageMilliseconds: number;
  measuredAt: number;
  /** Time of all stages that are over, without pauses. */
  finishedMilliseconds: number;
  wasEndedEarly: boolean;
};

export type SessionSummary = {
  seconds: number;
  doneCount: number;
  skippedCount: number;
  totalCount: number;
  wasEndedEarly: boolean;
};

export function startSession(id: string, stages: readonly Stage[], now: number): SessionState {
  return {
    id,
    startedAt: now,
    date: formatLocalDate(new Date(now)),
    status: 'running',
    stages,
    finishedStages: [],
    stageMilliseconds: 0,
    measuredAt: now,
    finishedMilliseconds: 0,
    wasEndedEarly: false,
  };
}

/** What has to be kept to go on with the session after the application was closed. */
export type SessionProgress = Pick<
  SessionState,
  'id' | 'startedAt' | 'date' | 'stages' | 'finishedStages' | 'finishedMilliseconds' | 'wasEndedEarly'
>;

/** Waits, paused, at the beginning of the interrupted stage. A session that had already ended stays finished. */
export function restoreSession(progress: SessionProgress): SessionState {
  const hasEnded = progress.wasEndedEarly || progress.finishedStages.length === progress.stages.length;

  return {
    ...progress,
    status: hasEnded ? 'finished' : 'paused',
    stageMilliseconds: 0,
    measuredAt: progress.startedAt,
  };
}

export function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  if (event.type === 'recordReps') {
    return recordReps(state, event);
  }

  if (state.status === 'finished') {
    return state;
  }

  if (state.status === 'paused') {
    return reducePaused(state, event);
  }

  const measured = measure(state, event.now);
  const current = finishEndedCountdown(measured);
  const hasMovedOn = current !== measured;

  switch (event.type) {
    case 'complete':
      return hasMovedOn ? current : finishStage(current, 'done');
    case 'skip':
      return hasMovedOn ? current : finishStage(current, 'skipped');
    case 'extendBreak':
      return hasMovedOn ? current : extendBreak(current);
    case 'pause':
      return current.status === 'running' ? { ...current, status: 'paused' } : current;
    case 'end':
      return endEarly(current);
    case 'tick':
    case 'resume':
      return current;
  }
}

export type CountedSet = { stageIndex: number; stage: ExerciseStage; reps: number | undefined };

/** Lists the finished sets that are counted in repetitions. Skipped sets are left out. */
export function getCountedSets(state: SessionState): CountedSet[] {
  return state.finishedStages.flatMap(({ outcome, reps }, stageIndex) => {
    const stage = state.stages[stageIndex];
    const isCounted = stage?.kind === 'exercise' && outcome === 'done' && isCountedInReps(stage.exerciseId);

    return isCounted ? [{ stageIndex, stage, reps }] : [];
  });
}

/** Returns the set that has just been done, for as long as the rest after it lasts. */
export function getSetBeforeRest(state: SessionState): CountedSet | undefined {
  if (getCurrentStage(state)?.kind !== 'break') {
    return undefined;
  }

  return getCountedSets(state).find(({ stageIndex }) => stageIndex === state.finishedStages.length - 1);
}

/** Returns undefined once the session is over. */
export function getCurrentStage(state: SessionState): Stage | undefined {
  return state.status === 'finished' ? undefined : state.stages[state.finishedStages.length];
}

export function getElapsedSeconds(state: SessionState): number {
  return state.stageMilliseconds / MILLISECONDS_PER_SECOND;
}

/** Returns undefined when the current stage has no guided repetitions. */
export function getCurrentRepetition(state: SessionState): { number: number; total: number } | undefined {
  const stage = getCurrentStage(state);

  if (stage?.kind !== 'exercise' || stage.timing.mode !== 'guidedReps') {
    return undefined;
  }

  const { reps, secondsPerRep } = stage.timing;

  return { number: Math.floor(getElapsedSeconds(state) / secondsPerRep) + 1, total: reps };
}

export function summarize(state: SessionState): SessionSummary {
  const finished = state.finishedStages.filter((_, index) => state.stages[index]?.kind === 'exercise');

  return {
    seconds: Math.floor(state.finishedMilliseconds / MILLISECONDS_PER_SECOND),
    doneCount: finished.filter(({ outcome }) => outcome === 'done').length,
    skippedCount: finished.filter(({ outcome }) => outcome === 'skipped').length,
    totalCount: state.stages.filter(isExerciseStage).length,
    wasEndedEarly: state.wasEndedEarly,
  };
}

function recordReps(state: SessionState, { stageIndex, reps }: RecordRepsEvent): SessionState {
  return {
    ...state,
    finishedStages: state.finishedStages.map((stage, index) => (index === stageIndex ? { ...stage, reps } : stage)),
  };
}

function reducePaused(state: SessionState, event: TimedEvent): SessionState {
  if (event.type === 'resume') {
    return { ...state, status: 'running', measuredAt: event.now };
  }

  return event.type === 'end' ? endEarly(state) : state;
}

/** A clock that was moved backwards adds nothing, and the time goes on from the new clock. */
function measure(state: SessionState, now: number): SessionState {
  const passed = Math.max(0, now - state.measuredAt);

  return { ...state, stageMilliseconds: state.stageMilliseconds + passed, measuredAt: now };
}

function finishEndedCountdown(state: SessionState): SessionState {
  const stage = getCurrentStage(state);
  const plannedSeconds = stage && getPlannedSeconds(stage);

  if (plannedSeconds === undefined) {
    return state;
  }

  const lateSeconds = getElapsedSeconds(state) - plannedSeconds;

  if (lateSeconds < 0) {
    return state;
  }

  const onTime = { ...state, stageMilliseconds: plannedSeconds * MILLISECONDS_PER_SECOND };
  const next = finishStage(onTime, 'done');

  if (next.status === 'finished' || lateSeconds <= LATE_COUNTDOWN_SECONDS) {
    return next;
  }

  return { ...next, status: 'paused' };
}

function finishStage(state: SessionState, outcome: FinishedStage['outcome']): SessionState {
  const finishedStages = [...state.finishedStages, { outcome, milliseconds: state.stageMilliseconds }];

  return {
    ...state,
    status: finishedStages.length === state.stages.length ? 'finished' : 'running',
    finishedStages,
    stageMilliseconds: 0,
    finishedMilliseconds: state.finishedMilliseconds + state.stageMilliseconds,
  };
}

/** The stage itself gets longer, so everything that reads its length follows. */
function extendBreak(state: SessionState): SessionState {
  const stage = getCurrentStage(state);

  if (stage?.kind !== 'break') {
    return state;
  }

  const extended = { ...stage, seconds: stage.seconds + BREAK_EXTENSION_SECONDS };

  return { ...state, stages: state.stages.with(state.finishedStages.length, extended) };
}

function endEarly(state: SessionState): SessionState {
  if (state.status === 'finished') {
    return state;
  }

  return {
    ...state,
    status: 'finished',
    stageMilliseconds: 0,
    finishedMilliseconds: state.finishedMilliseconds + state.stageMilliseconds,
    wasEndedEarly: true,
  };
}
