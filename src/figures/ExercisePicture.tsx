import { useMemo } from 'react';
import type { ExerciseId } from '@/exercises/exercises';
import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import { useLanguage } from '@/i18n/useLanguage';
import { FigureView } from './drawing/FigureView';
import { prepareFigure } from './drawing/prepareFigure';
import styles from './ExercisePicture.module.css';
import { FIGURES } from './poses';
import { FIGURE_TEXTS } from './texts';

type ExercisePictureProps = { exerciseId: ExerciseId };

/** A still picture of the most characteristic position. */
export function ExercisePicture({ exerciseId }: ExercisePictureProps) {
  const { language } = useLanguage();
  // Drawing all cards again on every tap on the start page would take most of a frame on a slow phone.
  const picture = useMemo(() => {
    const figure = FIGURES[exerciseId];
    const { getMoment, views } = prepareFigure(figure, 'right');
    const [view] = views;

    return { ...view, drawing: view.draw(getMoment(figure.mainMoment)) };
  }, [exerciseId]);

  const { describePicture, views } = FIGURE_TEXTS[language];
  const { name } = EXERCISE_TEXTS[language].exercises[exerciseId];

  return (
    <div className={styles.picture}>
      <FigureView
        drawing={picture.drawing}
        equipment={picture.equipment}
        frame={picture.frame}
        label={describePicture(name, views[picture.name])}
      />
    </div>
  );
}
