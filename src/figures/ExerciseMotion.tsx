import { useLayoutEffect, useMemo, useRef } from 'react';
import type { ExerciseId } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { getCycleSeconds, getPhase, type MotionClock } from './cycle';
import { FigureView } from './drawing/FigureView';
import { paintFigure } from './drawing/paintFigure';
import { prepareFigure, type TrainedSide } from './drawing/prepareFigure';
import styles from './ExerciseMotion.module.css';
import { FIGURES } from './poses';
import { FIGURE_TEXTS } from './texts';
import { useFrames } from './useFrames';

type ExerciseMotionProps = {
  exerciseId: ExerciseId;
  /** Exercises without sides look the same for both. */
  side?: TrainedSide;
  clock: MotionClock;
  hasAnimations: boolean;
  /** Marks an exercise that has not started yet. */
  isNext?: boolean;
};

const START_PHASE = 0;
const END_PHASE = 0.5;

/** Two views of the same moment of an exercise. Without animations it shows where the movement starts and ends. */
export function ExerciseMotion({
  exerciseId,
  side = 'right',
  clock,
  hasAnimations,
  isNext = false,
}: ExerciseMotionProps) {
  const { language } = useLanguage();
  const viewsRef = useRef<HTMLDivElement>(null);
  const cycleSeconds = getCycleSeconds(exerciseId);
  const isMovement = cycleSeconds !== undefined;
  const isAnimated = isMovement && hasAnimations;
  const showsBothEnds = isMovement && !hasAnimations;

  // The session renders again with every tick of its timer, and the pictures must not be drawn from the start each time.
  const { getMoment, views } = useMemo(() => {
    const prepared = prepareFigure(FIGURES[exerciseId], side);
    const phases = showsBothEnds ? [START_PHASE, END_PHASE] : [START_PHASE];
    const moments = phases.map(prepared.getMoment);

    return {
      getMoment: prepared.getMoment,
      views: prepared.views.map((view) => ({ ...view, drawings: moments.map(view.draw) })),
    };
  }, [exerciseId, side, showsBothEnds]);

  /** Both views get the same moment, so they never show different phases of the movement. */
  function showCurrentMoment() {
    if (!isAnimated) {
      return;
    }

    const moment = getMoment(getPhase(clock, Date.now(), cycleSeconds));
    const pictures = viewsRef.current?.querySelectorAll('svg') ?? [];

    for (const [index, picture] of pictures.entries()) {
      const drawing = views[index]?.draw(moment);

      if (drawing !== undefined) {
        paintFigure(picture, drawing);
      }
    }
  }

  useLayoutEffect(showCurrentMoment);
  useFrames(showCurrentMoment, isAnimated && clock.isRunning);

  const texts = FIGURE_TEXTS[language];
  const { name } = EXERCISE_TEXTS[language].exercises[exerciseId];
  const positions = showsBothEnds ? [texts.start, texts.end] : [];

  function describePicture(viewName: string, position: string | undefined): string {
    const picture = texts.describePicture(name, viewName);
    const picturedMoment = position === undefined ? picture : texts.describePosition(picture, position);

    return isNext ? texts.describeNext(picturedMoment) : picturedMoment;
  }

  return (
    <div className={styles.motion}>
      {isNext && <span className={styles.next}>{texts.next}</span>}
      <div ref={viewsRef} className={styles.views}>
        {views.map((view, viewIndex) => (
          <figure key={view.name} className={styles.view}>
            <div className={showsBothEnds ? styles.positions : undefined}>
              {view.drawings.map((drawing, index) => (
                <div key={positions[index] ?? 'current'}>
                  <div className={styles.picture}>
                    <FigureView
                      // React must not keep a picture that the animation has changed for another exercise or side.
                      key={`${exerciseId} ${side}`}
                      drawing={drawing}
                      equipment={view.equipment}
                      frame={view.frame}
                      label={describePicture(texts.views[view.name], positions[index])}
                    />
                  </div>
                  {positions[index] !== undefined && <span className={styles.position}>{positions[index]}</span>}
                </div>
              ))}
            </div>
            <figcaption className={styles.caption}>
              <span className={styles.name}>{texts.views[view.name]}</span>
              <span className={styles.tip}>{texts.tips[exerciseId][viewIndex]}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
