import type { ExerciseId } from '@/exercises/exercises';
import type { Language } from '@/i18n/languages';
import type { AreaName, ViewName } from './poses/figure';

type FigureTexts = {
  views: Record<ViewName, string>;
  /** What the first and the second view of the exercise make visible. */
  tips: Record<ExerciseId, readonly [string, string]>;
  areas: Record<AreaName, string>;
  areasTitle: string;
  start: string;
  end: string;
  next: string;
  describePicture: (exercise: string, view: string) => string;
  describePosition: (picture: string, position: string) => string;
  describeNext: (picture: string) => string;
};

export const FIGURE_TEXTS: Record<Language, FigureTexts> = {
  pl: {
    views: {
      side: 'Z boku',
      front: 'Z przodu',
      threeQuarterFront: 'Z przodu, ukośnie',
      threeQuarterBack: 'Z tyłu, ukośnie',
      threeQuarterAbove: 'Z góry, ukośnie',
      above: 'Z góry',
    },
    tips: {
      push: ['Tułów i nogi w jednej linii.', 'Dłonie stabilne, łokcie ukośnie w tył.'],
      row: ['Sztywny tułów, stopy zostają na miejscu.', 'Łokcie w tył, bez skręcania tułowia.'],
      squat: ['Biodra w dół, całe stopy na podłożu.', 'Kolana w kierunku palców stóp.'],
      hollow: ['Lędźwie przy podłodze, łopatki uniesione.', 'Nogi i ramiona symetrycznie.'],
      hang: ['Pewny chwyt i symetryczne barki.', 'Spokojny zwis, bez kołysania.'],
      cat: ['Płynnie zaokrąglaj i wyginaj plecy.', 'Dłonie pod barkami, kolana pod biodrami.'],
      thread: ['Przeprowadź ramię pod tułowiem.', 'Obróć klatkę, biodra zostają stabilne.'],
      dog: ['Biodra w górę, wydłużony kręgosłup.', 'Dłonie i stopy ustaw symetrycznie.'],
      couch: ['Lekko podwiń miednicę, nie wyginaj lędźwi.', 'Biodra na wprost, kolano nad stopą.'],
      deep: ['Komfortowa głębokość, pięty na podłodze.', 'Kolana w kierunku palców stóp.'],
      horse: ['Szeroki rozstaw, kolana w kierunku stóp.', 'Tułów pionowo, pięty na podłodze.'],
      ninety: ['Wydłuż tułów, nie dociskaj kolana.', 'Obie nogi ugięte pod kątem około 90°.'],
      run: ['Krótki krok i rozluźnione ramiona.', 'Barki spokojne, ręce pracują przód–tył.'],
      walk: ['Płynny krok w komfortowym tempie.', 'Rozluźnione barki, stopy do przodu.'],
    },
    areas: {
      chest: 'klatka piersiowa',
      triceps: 'triceps',
      frontShoulders: 'przód barków',
      back: 'plecy',
      upperBack: 'górna część pleców',
      spine: 'kręgosłup',
      biceps: 'biceps',
      backShoulders: 'tył barków',
      backShoulder: 'tył barku',
      shoulders: 'barki',
      forearms: 'przedramiona',
      abdomen: 'brzuch',
      buttocks: 'pośladki',
      buttock: 'pośladek',
      outerHip: 'zewnętrzna strona biodra',
      frontHip: 'przód biodra',
      thighs: 'uda',
      frontThighs: 'przód ud',
      frontThigh: 'przód uda',
      backThighs: 'tył ud',
      innerThighs: 'wewnętrzna strona ud',
      calves: 'łydki',
      ankles: 'kostki',
    },
    areasTitle: 'Pracujące lub rozciągane partie',
    start: 'Początek',
    end: 'Koniec',
    next: 'Następne ćwiczenie',
    describePicture: (exercise, view) => `${exercise}: ${view.toLowerCase()}`,
    describePosition: (picture, position) => `${picture}, ${position.toLowerCase()}`,
    describeNext: (picture) => `Następne: ${picture}`,
  },
  en: {
    views: {
      side: 'From the side',
      front: 'From the front',
      threeQuarterFront: 'From the front, at an angle',
      threeQuarterBack: 'From the back, at an angle',
      threeQuarterAbove: 'From above, at an angle',
      above: 'From above',
    },
    tips: {
      push: ['Trunk and legs in one line.', 'Hands steady, elbows diagonally back.'],
      row: ['Stiff trunk, feet stay in place.', 'Elbows back, no twisting.'],
      squat: ['Hips down, whole feet on the floor.', 'Knees in line with your toes.'],
      hollow: ['Lower back on the floor, shoulder blades up.', 'Legs and arms symmetrical.'],
      hang: ['Firm grip and level shoulders.', 'Hang calmly, without swinging.'],
      cat: ['Round and arch your back smoothly.', 'Hands under shoulders, knees under hips.'],
      thread: ['Slide your arm under your trunk.', 'Rotate your chest, keep your hips still.'],
      dog: ['Hips up, long spine.', 'Place hands and feet symmetrically.'],
      couch: ['Tuck your pelvis, do not arch your back.', 'Hips to the front, knee above the foot.'],
      deep: ['Comfortable depth, heels on the floor.', 'Knees in line with your toes.'],
      horse: ['Wide stance, knees in line with your feet.', 'Upright trunk, heels on the floor.'],
      ninety: ['Long trunk, do not press the knee down.', 'Both legs bent at about 90°.'],
      run: ['Short steps and relaxed arms.', 'Calm shoulders, arms swing front to back.'],
      walk: ['Smooth steps at a comfortable pace.', 'Relaxed shoulders, feet pointing forward.'],
    },
    areas: {
      chest: 'chest',
      triceps: 'triceps',
      frontShoulders: 'front of shoulders',
      back: 'back',
      upperBack: 'upper back',
      spine: 'spine',
      biceps: 'biceps',
      backShoulders: 'back of shoulders',
      backShoulder: 'back of shoulder',
      shoulders: 'shoulders',
      forearms: 'forearms',
      abdomen: 'abdomen',
      buttocks: 'buttocks',
      buttock: 'buttock',
      outerHip: 'outer hip',
      frontHip: 'front of hip',
      thighs: 'thighs',
      frontThighs: 'front of thighs',
      frontThigh: 'front of thigh',
      backThighs: 'back of thighs',
      innerThighs: 'inner thighs',
      calves: 'calves',
      ankles: 'ankles',
    },
    areasTitle: 'Working or stretched areas',
    start: 'Start',
    end: 'End',
    next: 'Next exercise',
    describePicture: (exercise, view) => `${exercise}: ${view.toLowerCase()}`,
    describePosition: (picture, position) => `${picture}, ${position.toLowerCase()}`,
    describeNext: (picture) => `Next: ${picture}`,
  },
};
