import type { Language } from '@/i18n/languages';
import type { ExerciseId, Group } from './exercises';

type ExerciseText = { name: string; dose: string; cues: readonly [string, string, string] };
type GroupText = { name: string; frequency: string };

type CatalogueTexts = {
  groups: Record<Group, GroupText>;
  exercises: Record<ExerciseId, ExerciseText>;
};

export const EXERCISE_TEXTS: Record<Language, CatalogueTexts> = {
  pl: {
    groups: {
      strength: { name: 'Siła', frequency: '2× w tygodniu' },
      mobility: { name: 'Mobilność', frequency: '3–5× w tygodniu' },
      cardio: { name: 'Cardio', frequency: '1× w tygodniu + spacery' },
    },
    exercises: {
      push: {
        name: 'Pompki',
        dose: '3 serie · do upadku technicznego',
        cues: [
          'Utrzymuj ciało w jednej linii od głowy do pięt.',
          'Opuszczaj klatkę w kontrolowanym tempie; łokcie prowadź lekko na zewnątrz.',
          'Kończ serię, gdy nie jesteś w stanie utrzymać techniki.',
        ],
      },
      row: {
        name: 'Wiosłowanie na framudze',
        dose: '3 serie · do upadku technicznego',
        cues: [
          'Chwytaj wyłącznie pewny, stabilny punkt podparcia. Nie używaj luźnych elementów futryny.',
          'Utrzymuj tułów sztywny i przyciągaj klatkę, prowadząc łokcie w tył.',
          'Wracaj powoli do wyprostowanych ramion.',
        ],
      },
      squat: {
        name: 'Przysiady',
        dose: '3 serie · do upadku technicznego',
        cues: [
          'Całe stopy na podłożu; kolana prowadź zgodnie z kierunkiem palców.',
          'Schodź do komfortowej głębokości, zachowując kontrolę tułowia.',
          'Wróć do stania bez odbijania się w dole.',
        ],
      },
      hollow: {
        name: 'Hollow Hold',
        dose: '3 serie · do utraty pozycji',
        cues: [
          'Dociśnij odcinek lędźwiowy do podłogi i unieś łopatki.',
          'Nogi trzymaj tak nisko, jak pozwala utrzymanie lędźwi przy podłodze; w razie potrzeby ugnij kolana.',
          'Oddychaj, zakończ serię przy utracie pozycji.',
        ],
      },
      hang: {
        name: 'Zwis na drążku',
        dose: '3 serie · bezpieczny chwyt',
        cues: [
          'Używaj solidnie zamocowanego drążka. Chwyć go pewnie.',
          'Zwisaj w komfortowej pozycji barków; nie wstrzymuj oddechu.',
          'Zakończ serię przed utratą chwytu, schodząc w kontrolowany sposób.',
        ],
      },
      cat: {
        name: 'Cat-Cow',
        dose: '8 powtórzeń',
        cues: [
          'Ustaw dłonie pod barkami, kolana pod biodrami.',
          'Na wdechu delikatnie wygnij plecy, na wydechu zaokrąglij kręgosłup.',
          'Wykonuj ruch powoli, bez bólu.',
        ],
      },
      thread: {
        name: 'Thread the Needle',
        dose: '6 powtórzeń / strona',
        cues: [
          'Z pozycji na czworakach przeprowadź ramię pod drugim ramieniem.',
          'Obróć klatkę piersiową, utrzymując biodra w możliwie stabilnej pozycji.',
          'Wróć do czworaków i powtórz. Po sygnale zmień stronę.',
        ],
      },
      dog: {
        name: 'Downward Dog',
        dose: '45–60 s',
        cues: [
          'Wypchnij biodra do góry i w tył, wydłużając kręgosłup.',
          'Kolana mogą pozostać lekko ugięte; pięty nie muszą dotykać podłoża.',
          'Oddychaj spokojnie, nie forsuj zakresu.',
        ],
      },
      couch: {
        name: 'Couch Stretch',
        dose: '45–60 s / strona',
        cues: [
          'Ustaw jedną goleń przy ścianie lub kanapie, drugą stopę przed sobą.',
          'Zachowaj neutralny tułów, lekko podwiń miednicę.',
          'Podłóż miękkie podparcie pod kolano; zmień stronę po sygnale.',
        ],
      },
      deep: {
        name: 'Deep Squat Hold',
        dose: '45–60 s',
        cues: [
          'Zejdź do komfortowego głębokiego przysiadu.',
          'Utrzymuj pięty w kontakcie z podłożem, jeśli zakres na to pozwala.',
          'Nie wymuszaj głębokości; w razie potrzeby użyj lekkiego podparcia.',
        ],
      },
      horse: {
        name: 'Horse Stance',
        dose: '30–60 s',
        cues: [
          'Rozstaw stopy szerzej niż biodra, palce lekko na zewnątrz.',
          'Ugnij kolana zgodnie z kierunkiem stóp i utrzymaj tułów możliwie pionowo.',
          'Dostosuj głębokość do kontroli pozycji.',
        ],
      },
      ninety: {
        name: '90/90 Pigeon Sit',
        dose: '30–45 s / strona',
        cues: [
          'Usiądź z przednią i tylną nogą ugiętymi mniej więcej pod kątem 90°.',
          'Wydłuż tułów; nie wymuszaj rotacji kolana.',
          'Po sygnale zmień stronę, używając dłoni do podparcia w razie potrzeby.',
        ],
      },
      run: {
        name: 'Spokojny bieg / marszobieg',
        dose: '20–30 min · spokojne tempo',
        cues: [
          'Rozpocznij od spokojnego tempa.',
          'Utrzymuj intensywność pozwalającą na rozmowę; przejdź do marszu w razie potrzeby.',
          'Dostosuj tempo do samopoczucia.',
        ],
      },
      walk: {
        name: 'Spacer / bieżnia',
        dose: 'Dodatkowo · w miarę możliwości',
        cues: [
          'Idź naturalnym krokiem, z rozluźnionymi barkami.',
          'Ustaw tempo, przy którym czujesz się komfortowo.',
          'W przypadku bieżni korzystaj zgodnie z instrukcją producenta.',
        ],
      },
    },
  },
  en: {
    groups: {
      strength: { name: 'Strength', frequency: '2× a week' },
      mobility: { name: 'Mobility', frequency: '3–5× a week' },
      cardio: { name: 'Cardio', frequency: '1× a week + walks' },
    },
    exercises: {
      push: {
        name: 'Push-ups',
        dose: '3 sets · until your form breaks down',
        cues: [
          'Keep your body in one line from head to heels.',
          'Lower your chest at a controlled pace, with your elbows slightly out.',
          'End the set when you can no longer keep good form.',
        ],
      },
      row: {
        name: 'Door Frame Rows',
        dose: '3 sets · until your form breaks down',
        cues: [
          'Hold only a firm, stable point. Do not use loose parts of the door frame.',
          'Keep your trunk stiff and pull your chest in, driving your elbows back.',
          'Return slowly until your arms are straight.',
        ],
      },
      squat: {
        name: 'Squats',
        dose: '3 sets · until your form breaks down',
        cues: [
          'Keep your whole feet on the floor and your knees in line with your toes.',
          'Go down to a comfortable depth while keeping your trunk under control.',
          'Stand up again without bouncing at the bottom.',
        ],
      },
      hollow: {
        name: 'Hollow Hold',
        dose: '3 sets · until you lose the position',
        cues: [
          'Press your lower back into the floor and lift your shoulder blades.',
          'Keep your legs as low as you can with your lower back on the floor; bend your knees if you need to.',
          'Keep breathing and end the set when you lose the position.',
        ],
      },
      hang: {
        name: 'Bar Hang',
        dose: '3 sets · safe grip',
        cues: [
          'Use a firmly fixed bar and hold it securely.',
          'Hang with your shoulders in a comfortable position; do not hold your breath.',
          'End the set before your grip fails and step down with control.',
        ],
      },
      cat: {
        name: 'Cat-Cow',
        dose: '8 repetitions',
        cues: [
          'Place your hands under your shoulders and your knees under your hips.',
          'Gently arch your back as you breathe in and round it as you breathe out.',
          'Move slowly and without pain.',
        ],
      },
      thread: {
        name: 'Thread the Needle',
        dose: '6 repetitions / side',
        cues: [
          'On your hands and knees, slide one arm under the other.',
          'Rotate your chest and keep your hips as still as you can.',
          'Return to your hands and knees and repeat. Change sides after the signal.',
        ],
      },
      dog: {
        name: 'Downward Dog',
        dose: '45–60 s',
        cues: [
          'Push your hips up and back to lengthen your spine.',
          'Your knees can stay slightly bent; your heels do not have to touch the floor.',
          'Breathe calmly and do not force the range.',
        ],
      },
      couch: {
        name: 'Couch Stretch',
        dose: '45–60 s / side',
        cues: [
          'Place one shin against a wall or a couch and the other foot in front of you.',
          'Keep your trunk neutral and tuck your pelvis slightly.',
          'Put something soft under your knee; change sides after the signal.',
        ],
      },
      deep: {
        name: 'Deep Squat Hold',
        dose: '45–60 s',
        cues: [
          'Go down into a comfortable deep squat.',
          'Keep your heels on the floor if your range allows it.',
          'Do not force the depth; use light support if you need it.',
        ],
      },
      horse: {
        name: 'Horse Stance',
        dose: '30–60 s',
        cues: [
          'Place your feet wider than your hips, with your toes slightly out.',
          'Bend your knees in line with your feet and keep your trunk as upright as you can.',
          'Choose a depth at which you control the position.',
        ],
      },
      ninety: {
        name: '90/90 Pigeon Sit',
        dose: '30–45 s / side',
        cues: [
          'Sit with your front and back legs bent at about 90°.',
          'Lengthen your trunk; do not force your knee to rotate.',
          'Change sides after the signal, using your hands for support if you need to.',
        ],
      },
      run: {
        name: 'Easy Run or Run-Walk',
        dose: '20–30 min · easy pace',
        cues: [
          'Start at an easy pace.',
          'Keep an intensity at which you can talk; walk whenever you need to.',
          'Adjust the pace to how you feel.',
        ],
      },
      walk: {
        name: 'Walk or Treadmill',
        dose: 'Extra · whenever you can',
        cues: [
          'Walk naturally, with relaxed shoulders.',
          'Set a pace that feels comfortable.',
          "On a treadmill, follow the manufacturer's instructions.",
        ],
      },
    },
  },
};
