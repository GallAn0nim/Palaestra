import { useEffect, useState } from 'react';
import { ExerciseMotion } from '@/figures/ExerciseMotion';
import { useWorkouts, type WorkoutHistory } from '@/history/useWorkouts';
import { useWorkoutSaving } from '@/history/useWorkoutSaving';
import type { Workout } from '@/history/workout';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { getWeekProgress, type WeekProgress } from '@/week/weeklyTargets';
import { isExerciseStage } from './buildStages';
import { describeStage } from './describeStage';
import { EndQuestion } from './EndQuestion';
import { formatClock } from './formatClock';
import styles from './SessionPage.module.css';
import {
  getCurrentRepetition,
  getCurrentStage,
  getElapsedSeconds,
  getSetBeforeRest,
  type SessionState,
} from './sessionReducer';
import { SetRepPicker } from './SetRepPicker';
import { BREAK_EXTENSION_SECONDS } from './settings';
import { unlockSounds } from './sounds';
import { StageQueue } from './StageQueue';
import { SummaryPage } from './SummaryPage';
import { useSession } from './useSession';
import { useWakeLock } from './useWakeLock';

type SessionPageProps = {
  /** A new session or a resumed one. */
  initialState: SessionState;
  hasSounds: boolean;
  hasAnimations: boolean;
  hasWeeklyTargets: boolean;
  onChangeSounds: (hasSounds: boolean) => void;
  /** Gives back a session that could not be saved, so that it is not lost. */
  onClose: (unsaved?: SessionState) => void;
};

export function SessionPage({
  initialState,
  hasSounds,
  hasAnimations,
  hasWeeklyTargets,
  onChangeSounds,
  onClose,
}: SessionPageProps) {
  const { language, texts } = useLanguage();
  const { state, remainingSeconds, send, recordReps } = useSession(initialState, hasSounds);
  const { stages } = state;
  const { progress: saving, retry } = useWorkoutSaving(state);
  const history = useWorkouts();
  // Until the history is read, the suggested buttons are not known. Without a history the question still works.
  const earlierWorkouts = history.state === 'loading' ? undefined : getEarlierWorkouts(history, state.id);
  const headingRef = useScreenHeading();
  const isPaused = state.status === 'paused';
  const cannotKeepScreenOn = useWakeLock(state.status === 'running');
  const [isNoticeClosed, setIsNoticeClosed] = useState(false);
  const [endQuestion, setEndQuestion] = useState<{ resumesAfterwards: boolean }>();

  const stageIndex = state.finishedStages.length;

  // The buttons of a break disappear with it, and would take the focus with them.
  useEffect(() => {
    if (document.activeElement === document.body) {
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [stageIndex, headingRef]);

  function togglePause() {
    if (isPaused && hasSounds) {
      void unlockSounds();
    }

    send(isPaused ? 'resume' : 'pause');
  }

  useEffect(() => {
    function togglePauseWithSpace(event: KeyboardEvent) {
      const isOnControl =
        event.target instanceof Element && event.target.closest('button, input, select, dialog') !== null;

      if (event.code === 'Space' && !event.repeat && !isOnControl && endQuestion === undefined) {
        event.preventDefault();
        togglePause();
      }
    }

    document.addEventListener('keydown', togglePauseWithSpace);

    return () => document.removeEventListener('keydown', togglePauseWithSpace);
  });

  function toggleSounds() {
    if (!hasSounds) {
      void unlockSounds();
    }

    onChangeSounds(!hasSounds);
  }

  /** Leaves the button, so that Space pauses the new stage instead of ending it. */
  function leaveStage(type: 'complete' | 'skip') {
    send(type);
    headingRef.current?.focus({ preventScroll: true });
  }

  function askToEnd() {
    setEndQuestion({ resumesAfterwards: !isPaused });
    send('pause');
  }

  function continueSession() {
    setEndQuestion(undefined);

    if (endQuestion?.resumesAfterwards) {
      send('resume');
    }
  }

  const stage = getCurrentStage(state);

  if (stage === undefined) {
    return (
      <SummaryPage
        session={state}
        earlierWorkouts={earlierWorkouts}
        weekProgress={hasWeeklyTargets ? getWeekOfSession(history, state) : undefined}
        onRecordReps={recordReps}
        saving={saving}
        onRetrySaving={retry}
        onClose={() => onClose(saving.state === 'failed' ? state : undefined)}
      />
    );
  }

  const { phase, title, detail, cue, clockCaption, completeLabel } = describeStage(stage, language, texts);
  const isExercise = stage.kind === 'exercise';
  const isBreak = stage.kind === 'break';
  const { exerciseId, side } = isExercise ? stage : stage.next;
  const clockSeconds = remainingSeconds ?? Math.floor(getElapsedSeconds(state));
  const repetition = getCurrentRepetition(state);
  const totalCount = stages.filter(isExerciseStage).length;
  const finishedCount = stages.slice(0, state.finishedStages.length).filter(isExerciseStage).length;
  const setBeforeRest = getSetBeforeRest(state);
  // The question and the picture do not fit a phone together, so then the picture goes below the buttons.
  const asksForReps = setBeforeRest !== undefined;
  const illustration = (
    <div className={styles.illustration}>
      <ExerciseMotion
        exerciseId={exerciseId}
        side={side}
        clock={{
          elapsedMilliseconds: state.stageMilliseconds,
          measuredAt: state.measuredAt,
          isRunning: state.status === 'running',
        }}
        hasAnimations={hasAnimations}
        isNext={!isExercise}
      />
    </div>
  );
  const progressLabel = isExercise ? texts.session.currentStage : texts.session.nextStage;

  return (
    <div className={styles.session}>
      <div className={styles.top}>
        <Button variant="ghost" onClick={askToEnd}>
          <Icon name="back" />
          {texts.session.end}
        </Button>
        <span className={styles.stageNumber}>{progressLabel(finishedCount + 1, totalCount)}</span>
        <IconButton
          icon={hasSounds ? 'soundOn' : 'soundOff'}
          label={hasSounds ? texts.session.turnSoundsOff : texts.session.turnSoundsOn}
          onClick={toggleSounds}
        />
      </div>
      <progress
        className={styles.progress}
        aria-label={texts.session.progress}
        value={finishedCount}
        max={totalCount}
      />
      {cannotKeepScreenOn && !isNoticeClosed && (
        <output className={styles.notice}>
          {texts.session.screenMayTurnOff}
          <IconButton icon="close" label={texts.session.closeNotice} onClick={() => setIsNoticeClosed(true)} />
        </output>
      )}
      <div className={styles.layout}>
        <section className={isExercise ? styles.stage : `${styles.stage} ${styles.isBreak}`}>
          <span className={styles.phase}>{isPaused ? texts.session.paused : phase}</span>
          <div aria-live="polite">
            <h1 ref={headingRef} className={styles.title} tabIndex={-1}>
              {title}
            </h1>
            <p className={styles.detail}>{detail}</p>
          </div>
          {!asksForReps && illustration}
          <div className={styles.clock} role="timer">
            {formatClock(clockSeconds)}
          </div>
          <p className={styles.caption}>{clockCaption}</p>
          {repetition !== undefined && (
            <p className={styles.repetition}>{texts.session.repetition(repetition.number, repetition.total)}</p>
          )}
          {asksForReps && earlierWorkouts !== undefined && (
            <div className={styles.reps}>
              <SetRepPicker
                countedSet={setBeforeRest}
                session={state}
                earlierWorkouts={earlierWorkouts}
                onRecord={recordReps}
              />
            </div>
          )}
          <div className={isBreak ? `${styles.controls} ${styles.breakControls}` : styles.controls}>
            <Button onClick={togglePause}>
              {!isBreak && <Icon name={isPaused ? 'play' : 'pause'} />}
              {isPaused ? texts.session.resume : texts.session.pause}
            </Button>
            {isBreak && (
              <>
                <Button
                  aria-label={texts.session.extendBreak(BREAK_EXTENSION_SECONDS)}
                  disabled={isPaused}
                  onClick={() => send('extendBreak')}
                >
                  +{texts.length.seconds(BREAK_EXTENSION_SECONDS)}
                </Button>
                <Button aria-label={completeLabel} disabled={isPaused} onClick={() => leaveStage('complete')}>
                  {texts.session.skip}
                </Button>
              </>
            )}
            {!isBreak && (
              <Button variant="primary" disabled={isPaused} onClick={() => leaveStage('complete')}>
                {completeLabel}
              </Button>
            )}
            {isExercise && (
              <Button variant="ghost" disabled={isPaused} onClick={() => leaveStage('skip')}>
                {texts.session.skipStage}
              </Button>
            )}
          </div>
          {asksForReps && illustration}
        </section>
        <div className={styles.side}>
          <section className={styles.cue} aria-labelledby="cue-title">
            <h2 id="cue-title" className={styles.cueTitle}>
              {texts.session.technique}
            </h2>
            {cue}
          </section>
          <StageQueue remainingStages={stages.slice(state.finishedStages.length)} />
        </div>
      </div>
      {endQuestion !== undefined && <EndQuestion onContinue={continueSession} onEnd={() => send('end')} />}
    </div>
  );
}

/** Leaves out the workout of this session, which is in the history as soon as the summary is shown. */
function getEarlierWorkouts(history: WorkoutHistory, sessionId: string): Workout[] {
  return history.state === 'ready' ? history.workouts.filter(({ id }) => id !== sessionId) : [];
}

/** Returns undefined until the workout of this session is in the history, so an unsaved one is never counted. */
function getWeekOfSession(history: WorkoutHistory, { id, date }: SessionState): WeekProgress | undefined {
  const isSaved = history.state === 'ready' && history.workouts.some((workout) => workout.id === id);

  return isSaved ? getWeekProgress(history.workouts, date) : undefined;
}
