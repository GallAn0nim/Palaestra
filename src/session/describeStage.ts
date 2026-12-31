import { EXERCISE_TEXTS } from '@/exercises/exerciseTexts';
import type { Language } from '@/i18n/languages';
import type { Dictionary } from '@/i18n/pl';
import type { ExerciseStage, Stage } from './types';

type StageDescription = {
  phase: string;
  title: string;
  detail: string;
  cue: string;
  clockCaption: string;
  completeLabel: string;
};

export function describeStage(stage: Stage, language: Language, texts: Dictionary): StageDescription {
  const { exercises } = EXERCISE_TEXTS[language];
  const { session } = texts;

  if (stage.kind === 'exercise') {
    const { name, dose, cues } = exercises[stage.exerciseId];
    const isOpen = stage.timing.mode === 'open';

    return {
      phase: session.exercise,
      title: name,
      detail: describePart(stage, texts) ?? dose,
      cue: cues[0],
      clockCaption: isOpen ? session.setTime : session.remaining,
      completeLabel: isOpen ? session.completeSet : session.completeStage,
    };
  }

  const nextName = exercises[stage.next.exerciseId].name;
  const nextPart = describePart(stage.next, texts);
  const breakTexts = getBreakTexts(stage, texts);

  return {
    ...breakTexts,
    detail: session.next(nextPart === undefined ? nextName : `${nextName} · ${nextPart}`),
    cue: exercises[stage.next.exerciseId].cues[0],
    clockCaption: session.remaining,
    completeLabel: session.skipCountdown,
  };
}

function getBreakTexts(stage: Exclude<Stage, ExerciseStage>, { session }: Dictionary) {
  if (stage.kind === 'preparation') {
    return { phase: session.preparation, title: session.getReady };
  }

  return stage.isSideChange
    ? { phase: session.sideChange, title: session.changeSides }
    : { phase: session.break, title: session.rest };
}

/** Names the set or the side. Returns undefined for an exercise done in one stage. */
function describePart(stage: ExerciseStage, { session }: Dictionary): string | undefined {
  if (stage.side !== undefined) {
    return session.sides[stage.side];
  }

  return stage.total > 1 ? session.set(stage.number, stage.total) : undefined;
}
