import { useEffect, useState } from 'react';
import { ExerciseMotion } from '@/figures/ExerciseMotion';
import { useLanguage } from '@/i18n/useLanguage';
import { Button } from '@/shared/Button';
import { Icon } from '@/shared/Icon';
import { IconButton } from '@/shared/IconButton';
import { useScreenHeading } from '@/shared/useScreenHeading';
import { isExerciseStage } from './buildStages';
import { describeStage } from './describeStage';
import { EndQuestion } from './EndQuestion';
import { formatClock } from './formatClock';
import styles from './SessionPage.module.css';
import { getCurrentRepetition, getCurrentStage, getElapsedSeconds, summarize } from './sessionReducer';
import { unlockSounds } from './sounds';
import { StageQueue } from './StageQueue';
import { SummaryPage } from './SummaryPage';
import type { Stage } from './types';
import { useSession } from './useSession';
import { useWakeLock } from './useWakeLock';

type SessionPageProps = {
  stages: readonly Stage[];
  hasSounds: boolean;
  hasAnimations: boolean;
  onChangeSounds: (hasSounds: boolean) => void;
  onClose: () => void;
};

export function SessionPage({ stages, hasSounds, hasAnimations, onChangeSounds, onClose }: SessionPageProps) {
  const { language, texts } = useLanguage();
  const { state, remainingSeconds, send } = useSession(stages, hasSounds);
  const headingRef = useScreenHeading();
  const isPaused = state.status === 'paused';
  const cannotKeepScreenOn = useWakeLock(state.status === 'running');
  const [isNoticeClosed, setIsNoticeClosed] = useState(false);
  const [endQuestion, setEndQuestion] = useState<{ resumesAfterwards: boolean }>();

  function togglePause() {
    if (isPaused && hasSounds) {
      void unlockSounds();
    }

    send(isPaused ? 'resume' : 'pause');
  }

  useEffect(() => {
    function togglePauseWithSpace(event: KeyboardEvent) {
      const isOnControl = event.target instanceof Element && event.target.closest('button, input, dialog') !== null;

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
    return <SummaryPage summary={summarize(state)} onClose={onClose} />;
  }

  const { phase, title, detail, cue, clockCaption, completeLabel } = describeStage(stage, language, texts);
  const isExercise = stage.kind === 'exercise';
  const { exerciseId, side } = isExercise ? stage : stage.next;
  const clockSeconds = remainingSeconds ?? Math.floor(getElapsedSeconds(state));
  const repetition = getCurrentRepetition(state);
  const totalCount = stages.filter(isExerciseStage).length;
  const finishedCount = stages.slice(0, state.outcomes.length).filter(isExerciseStage).length;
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
          <div className={styles.clock} role="timer">
            {formatClock(clockSeconds)}
          </div>
          <p className={styles.caption}>{clockCaption}</p>
          {repetition !== undefined && (
            <p className={styles.repetition}>{texts.session.repetition(repetition.number, repetition.total)}</p>
          )}
          <div className={styles.controls}>
            <Button onClick={togglePause}>
              <Icon name={isPaused ? 'play' : 'pause'} />
              {isPaused ? texts.session.resume : texts.session.pause}
            </Button>
            <Button variant="primary" disabled={isPaused} onClick={() => leaveStage('complete')}>
              {completeLabel}
            </Button>
            {isExercise && (
              <Button variant="ghost" disabled={isPaused} onClick={() => leaveStage('skip')}>
                {texts.session.skipStage}
              </Button>
            )}
          </div>
        </section>
        <div className={styles.side}>
          <section className={styles.cue} aria-labelledby="cue-title">
            <h2 id="cue-title" className={styles.cueTitle}>
              {texts.session.technique}
            </h2>
            {cue}
          </section>
          <StageQueue remainingStages={stages.slice(state.outcomes.length)} />
        </div>
      </div>
      {endQuestion !== undefined && <EndQuestion onContinue={continueSession} onEnd={() => send('end')} />}
    </div>
  );
}
