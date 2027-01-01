# Architecture

A static single-page application. Everything runs in the browser; there is no back end, so business rules live in plain TypeScript functions, each in one place.

## Stack
| Area | Choice | Why | Rejected alternatives |
|---|---|---|---|
| UI | React, Vite, TypeScript (`strict`) | The user's default for applications; the session, forms and statistics are stateful | Plain TypeScript: the draft shows how one script grows hard to change |
| Styles | CSS Modules and design tokens (custom properties) | The user's default | Tailwind, CSS-in-JS: another layer without a need |
| Navigation | Hash routes (`#/`, `#/routines?routine=<id>`, `#/statistics?month=2027-01&day=2027-01-15`) in a small own hook | GitHub Pages has no fallback for deep links; three pages do not justify a library | React Router: a dependency for three routes. History API: refresh on a deep link returns 404 |
| History storage | IndexedDB through `idb` | One record per workout, transactions, no practical size limit, two tabs do not overwrite each other | `localStorage` for everything: one growing text, about 5 MB, last tab wins |
| Settings, selection, routines, unfinished session | `localStorage` | Small, and written synchronously, so it survives a tab being closed | IndexedDB: a write may not finish while the page closes |
| Languages | Typed dictionaries, `Intl` for dates, numbers and plurals | Two languages and a fixed set of texts; a missing translation fails the build | i18next: more machinery than needed |
| Illustrations | SVG drawn from one posed 3D body model | See "Illustrations" | See `openspec/changes/archive/2026-12-31-exercise-illustrations/design.md` |
| Offline | `vite-plugin-pwa` | Generates the manifest and a correct precache | Hand-written service worker: easy to get cache updates wrong |
| Hosting | GitHub Pages, published by GitHub Actions from `master` | The user's requirement; `master` is the release branch | A `gh-pages` branch: build output in git |
| Tests | Vitest with Testing Library, Playwright | The user's default | — |

TanStack Query is left out on purpose: there is no server data. A React Hook Form is not needed either, because the forms have only a few fields.

## Components

```mermaid
flowchart LR
  training[training: selection] --> session[session: state machine, timers]
  exercises[exercises: catalogue] --> training
  exercises --> session
  exercises --> routines[routines: localStorage]
  routines --> training
  figures[figures: body model, poses] --> training
  figures --> session
  session -->|finished workout| history[history: IndexedDB]
  session -->|snapshot after each stage| recovery[recovery: localStorage]
  history --> statistics[statistics: calendar, streaks, progress]
  history --> week[week: targets, suggestion]
  week --> training
  week --> session
  week --> statistics
  history <--> backup[backup: export, import]
  routines <--> backup
  settings[settings] --> session
  settings --> routines
```

| Folder in `src/` | Responsibility |
|---|---|
| `app/` | Shell, header, hash routes, which screen is shown |
| `exercises/` | The catalogue: ids, groups, modes, durations, texts in both languages |
| `training/` | Start page: cards, presets, selection, session plan, exercise preview |
| `routines/` | Routines page, the details and the form of a routine, the order of its exercises, storing and validating routines, the durations of a session |
| `session/` | Building stages, the session state machine, timers, sounds, screen lock, summary |
| `settings/` | Settings with limits and defaults, settings dialog |
| `i18n/` | Dictionaries, current language, formatting |
| `figures/` | Body model, poses, projection to SVG, animation |
| `history/` | Workout types, IndexedDB access, saving, recovery, reps |
| `backup/` | Backup file format, validation, export, import |
| `week/` | Weekly targets, the progress of a week, streaks, the suggested group, today's date |
| `statistics/` | Statistics page and the other calculations on the history |
| `offline/` | Service worker registration, update notice, install hints |
| `shared/` | Only what two or more features use: storage helper, dialog, buttons, icons, tokens |

An active session is application state, not a route: while it runs, the session screen is shown whatever the hash says, so Back cannot lose a workout. An unfinished session found on start is offered the same way, before any page. Leaving either of them leads to the training page.

## Data model

```ts
type Group = 'strength' | 'mobility' | 'cardio';

type Workout = {
  id: string;                 // UUID, created when the session starts
  source: 'session' | 'manual';
  date: string;               // YYYY-MM-DD in the device's time zone when it started
  startedAt?: string;         // ISO instant; absent for manual workouts
  activeSeconds: number;      // includes rests, excludes pauses
  status: 'complete' | 'partial';
  stages: StageResult[];
};

type StageResult = {
  exerciseId: string;
  number: number;             // set or side, from 1
  side?: 'left' | 'right';
  result: 'done' | 'skipped' | 'notReached';
  seconds?: number;           // measured; absent for manual strength and mobility entries
  reps?: number;              // only for exercises counted in reps, only when recorded
};

type Routine = {
  id: string;                 // UUID
  name: string;               // 1–40 characters, may repeat
  exerciseIds: ExerciseId[];  // at least one, in the order chosen by the person
  durations?: Durations;      // absent when the routine follows the general settings
};
```

- `date` is stored, not calculated, so a workout never moves to another day after travelling or importing.
- `complete` means the session reached its end, even with skipped stages. `partial` means it was ended early.
- A workout with no `done` stage is never saved.
- A saved workout does not change once its summary is left. It can only be deleted. This makes import a simple union by `id`.
- A workout does not refer to a routine, so changing or deleting a routine never touches the history.
- Exercise ids are permanent. Texts of the application are never stored.

## Cross-cutting decisions
- **Time:** stages are measured with the wall clock (`Date.now()`), never by counting ticks, so a locked phone or a throttled tab does not stretch a timer. Pure functions receive the current time as a parameter.
- **Validation:** data from `localStorage`, IndexedDB, the URL and backup files is checked once, where it enters. Invalid settings fall back to defaults; an invalid backup is rejected as a whole. A damaged record in IndexedDB is left out of the history and of exports but stays in the database, until a backup with a good copy replaces it.
- **Storage failures** are shown to the user. A workout that could not be saved stays on the summary with "Try again" and "Save to file".
- **Privacy:** no analytics, no external requests, fonts or scripts. The history and the routines leave the device only in a file the user exports.
- **Look:** the draft's dark green theme, turned into design tokens. Dark theme only.
- **Accessibility:** WCAG AA contrast, full keyboard use, 44 px touch targets, layout from 375 px, `prefers-reduced-motion` respected.
- **Dialogs:** every dialog uses `shared/Dialog.tsx`. Its title and buttons stay in place and only the content scrolls; on screens lower than 400 px the whole dialog scrolls. The content can take the focus, because Safari scrolls with the keyboard only what has the focus.
- **Lengths of time:** `formatClock` writes running time, `formatDuration` finished lengths with units, and `formatHours` the totals of a month in full minutes.
- **Branches:** pull requests go to `develop`; publishing happens from `master`.
- **Start page:** nothing is drawn below the title until the history is read or fails, so the week does not push the presets down under the finger.
- **Presets:** which presets are active is calculated from the selected exercises and never stored. While a routine is chosen, no preset is active, and choosing one starts a new selection.
- **Choosing a routine:** the id of the chosen routine is stored next to the selection. Exercises changed on the start page count for the next session only; starting it brings back those of the routine. `getSessionSettings` puts the own durations of the routine in the place of the general ones.
- **Order of exercises:** `orderExercises` is the only rule: exercises of the routine first, in its order, then the others in catalogue order. The form and the start page use it. The stored selection is a set, so its own order means nothing. The summary and the statistics keep the catalogue order.
- **Dragging exercises:** own code on Pointer Events, only from a handle, so the rest of a row scrolls the page. Up and down buttons do the same for the keyboard and screen readers.
- **Routines in two tabs:** every change writes the whole list, and the other tabs follow it through the `storage` event. When the browser refuses to store the list, it works until the page is closed and the page says so.
- **Routines in a backup:** the list is an optional part of format version 1, so older files stay usable. An import adds only missing routines. It writes them before the workouts and removes them again when the workouts cannot be saved.
- **Weekly targets:** they are hidden until the person turns on `hasWeeklyTargets` in the settings. The start page, the summary and the statistics check it; the calculations in `week/` do not know about it.
- **Longer breaks:** adding time replaces the current break in the stages of the session with a longer one, so the clock, late countdowns, signals and the kept progress follow without a special case.
- **Comparison on the summary:** the same sets are compared with the latest workout that started earlier, and a record is a best set better than in all earlier workouts.

## Illustrations
One 3D body with fixed bone lengths is posed per exercise by targets for pelvis, trunk, hands and feet. Inverse kinematics finds the elbows and knees. Every view is a projection of that same pose, so views cannot contradict each other and planted hands and feet do not slide. The result is drawn as layered SVG: shaped limbs, clothing, soft light, depth, highlighted muscles.

- **Poses:** two-sided exercises are posed for the right side and mirrored for the left. A figure lists the hands, feet and knees that must stay in place, and the tests check that they reach their place and do not slide.
- **Animation:** React renders the figure once; after that a frame changes only the SVG paths. The moment comes from the session clock, so a pause needs no extra state. Nothing is drawn while the page is hidden.
- **Place in the session:** the picture stands above the countdown. During a rest that asks for repetitions it goes below the buttons, because both do not fit a phone.
- **Gallery:** `src/figures/gallery/` shows all poses during development and is not part of the build.

## Statistics
Everything is calculated from the whole history each time the page is drawn. Nothing calculated is stored, so it cannot disagree with the history after an import or a deletion.

- **Days:** a day is a text such as `2027-01-12` and is compared as text. Weeks and months are calculated in UTC in `shared/calendarDays.ts`, so a clock change cannot skip or repeat a day. Only "today" comes from the time zone of the device, and an open page checks it every minute.
- **Address:** choosing a day in the shown month replaces the address entry, and changing the month adds one. An impossible or future view leads to the current month.
- **Undo:** a workout is deleted at once and kept in memory by `App`, so undoing also works on the training page. Starting a session or closing the application ends the offer.
- **Workouts added by hand:** repetitions are typed into small optional fields, because the rep picker of the session is too large for several sets at once. A stage gets a time only when a run or a walk was added alone.
- **Order of panels:** this week comes first in the document, so the eye, Tab and screen readers follow the same order on a phone. On wide screens the grid places it next to the calendar.
- **Chart:** an own SVG line with one point for each workout, at equal distances. The same values are in a table.

## Offline and installing
The build generates a service worker that stores every file of the application in advance. There is no caching at run time, because nothing else is loaded.

- **Updates:** a new version waits until the person agrees or all windows are closed. Only the window that agreed is reloaded; the others go on, for example with a running session, and make the offer themselves on the training and statistics pages.
- **Installing:** the browser reports only once, early, that it can install the application, so `main.tsx` starts listening when the page loads. The settings use this report later, or show instructions.
- **Tests:** the end-to-end tests block service workers, except those about offline use and updates. These serve their own builds, so they can stop the server and publish a second version.

## Testing strategy
- **Unit (Vitest):** building stages, state machine, clock and catch-up rules, rep suggestions, statistics, backup validation and merge, bone lengths and joint limits of every pose.
- **Component (Testing Library):** screens in all states, by role and label, in both languages.
- **Dialogs:** focus, Escape, returning focus and scrolling are tested with Playwright, because jsdom has no modal dialogs.
- **Storage:** history tests run against `fake-indexeddb`.
- **End-to-end (Playwright, 375 px and desktop, Chromium and WebKit):** select → train → summary → reload → calendar; interrupt → resume; export → clean profile → import; offline start.
- **By hand on a real phone:** screen staying on, installing, sharing the backup file. Browsers in tests cannot prove these.
