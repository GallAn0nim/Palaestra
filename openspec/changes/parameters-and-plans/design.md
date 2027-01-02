# Design

## Context
See proposal.md for the motivation. Today the catalogue fixes sets and doses, `buildStages` turns a list of exercises and five durations into stages, and a session keeps its own stages from then on. That last property stays: a running or interrupted session never depends on a plan or a setting.

## Goals / Non-Goals
**Goals:** one description of a workout ("setup") used by the working session, a plan and the history; no loss of routines, settings or history during the update.

**Non-Goals:** a general training planner with weeks, progressions or supersets.

## Decisions

### One setup, three owners
```ts
type Target =
  | { kind: 'failure' }
  | { kind: 'reps'; reps: number }
  | { kind: 'time'; seconds: number; unit: 'seconds' | 'minutes' }
  | { kind: 'distance'; metres: number; unit: 'metres' | 'kilometres' };

type Modifier =
  | { kind: 'weight'; amount: number; unit: 'kg' | 'lb' }
  | { kind: 'incline'; amount: number; unit: 'degrees' | 'percent' }
  | { kind: 'bands'; note?: string }
  | { kind: 'note'; text: string };

type ExerciseParameters = { sets: number; target: Target; modifiers: Modifier[]; restSeconds?: number };
type PlannedExercise = ExerciseParameters & { exerciseId: ExerciseId };
type WorkoutSetup = { exercises: PlannedExercise[]; restBetweenSets: number; restBetweenExercises: number };

type Plan = { id: string; name: string; setup: WorkoutSetup };
type WorkingSession = { setup: WorkoutSetup; planId?: string };
```
The working session, a plan and a workout each hold their own copy. Time is stored in whole seconds and distance in whole metres; `unit` only remembers how the person wrote it, so changing the unit cannot change the value.
- *A reference to the plan instead of a copy:* rejected, because editing a plan would change history and today's session.
- *Storing the amount in the chosen unit:* rejected, because every calculation would need to convert, and 2.5 km and 2500 m would differ.

`restSeconds` is absent when the exercise follows the setup. Weight, incline and bands may appear once each, notes several times.

### The catalogue keeps facts, the base parameters move next to them
Each exercise gets `base: ExerciseParameters`, `hasSides`, `failureResult: 'reps' | 'time'`, an optional `secondsPerRep` for a guided pace, and search words in both languages. `mode` and `measure` disappear.

| Exercise | Base | Sides | To failure records | Pace |
|---|---|---|---|---|
| push, row, squat | 3 × to failure | no | repetitions | — |
| hollow, hang | 3 × to failure | no | time | — |
| cat | 1 × 8 repetitions | no | repetitions | 6 s |
| thread | 1 × 6 repetitions | yes | repetitions | 5 s |
| dog, deep | 1 × 50 s | no | time | — |
| couch | 1 × 50 s | yes | time | — |
| horse | 1 × 45 s | no | time | — |
| ninety | 1 × 35 s | yes | time | — |
| run | 1 × 25 min | no | time | — |
| walk | 1 × 5 min | no | time | — |

### How a target becomes a stage
| Target | Clock | Ends | Recorded |
|---|---|---|---|
| to failure | counts up | by hand | repetitions (asked) or the measured time |
| repetitions | counts up | by hand | repetitions (asked) |
| repetitions with a pace | guided | by itself | nothing asked, as today |
| time | counts down | by itself | measured time |
| distance | counts up | by hand | distance (asked) and the measured time |

One function, `getResultKind(exercise, target)`, answers which kind of result a set has; the session, the summary, the statistics and the validation of a workout use it.

Stages run set by set; a two-sided exercise does left and right in each set. The break after a side is the side change, after a set the rest between sets, after the last set the rest between exercises. `number` of a stage stays the set; `side` tells the side. In old workouts of two-sided exercises `number` is 1 and 2 for the two sides; they have no setup, so readers use the setup to tell the two apart and count the old ones as one set.

### Parameters of a newly added exercise
`getDefaultParameters(exerciseId, ownDefaults, shared)` is the only place with the order: own defaults of the exercise, then shared sets, target and modifiers, then the base. A shared target "to failure" means the failure of that exercise. Plans and today's changes need no rule, because they are copies.

Own defaults that equal what the exercise would get without them are not stored, so "My settings" never marks an unchanged exercise.

### Working session
One stored value replaces `selection` and `chosenRoutine`. Whether it differs from its plan is calculated by comparing the setups, never stored. Saving an edited plan refreshes the working session only when it was an unchanged copy; deleting the plan removes only `planId`.

Replacing the working session asks first when something would be lost: a changed plan, or without a plan anything chosen, ordered or changed by hand. A set made only of whole groups with default parameters is replaced without a question.
- *Always asking when the list is not empty, as in the prototype:* rejected, because moving between groups would ask every time.

New exercises go to the end. `orderExercises` and its catalogue order disappear.

### Plans
`src/plans/` replaces `src/routines/`. Storage stays in `localStorage` with the same rules as today: whole list, other tabs through the `storage` event, a damaged plan left out. Names are compared without case, accents and outer spaces.

Addresses: `#/plans`, `#/plans?plan=<id>`, `#/plans?edit=<id>` and `#/plans?edit=new`, `#/exercises`, `#/settings`. The editor is a page, because it holds the catalogue, the order and the parameters. Leaving it with unsaved changes asks; closing the tab uses the browser's own question.
- *Editing in a dialog, as today:* rejected, because parameters would open a dialog above a dialog.
- *Saving the order at once in the details, as today:* rejected, because the package confirms all changes of a plan with one save.

Starting a plan from the library uses its setup directly and leaves the working session alone.

### Workout in the history
`Workout` gets optional `setup`, `plan: { id, name }` and `finishedAt`; `StageResult` gets optional `metres`. All are optional, so workouts of older versions and workouts added by hand need no conversion and no new database version. `status` keeps its meaning. The number of times a plan was done and its last day are calculated from the history.
- *A new table for planned parameters:* rejected, because they are always read together with the workout.

The snapshot of an unfinished session gets the same optional fields, so a session interrupted before the update can still be resumed.

### Conversion of stored data
Done once, when the new value is missing and the old one exists; old values are removed only after the new ones are written.
- General durations: strength rest → rest between sets; rest between exercises starts at 15 s; transition → side change; preparation stays. A changed run or walk time becomes the own default of that exercise.
- Routine → plan with the same id and name; repeated names get a number. Exercises get base parameters, and the routine's own or general run and walk times. The rest between sets is the strength rest. The rest between exercises is the strength rest when the routine has a strength exercise and the transition otherwise, so breaks do not become shorter than today.
- Selection → working session, with the chosen routine as its plan. Exercises changed for one session stay changed.

### Backup
Format version 2 holds `workouts` with the new fields and `plans` in place of `routines`. Files of version 1 are read and their routines converted by the same function, using the general values on this device where a routine had none. Everything else in the file waits for the change `full-backup`.

### Distance
Asked during the break after the set, or on the summary after the last one, in a field prefilled with the target. Without confirmation nothing is recorded, as with repetitions.
- *Counting the target as the result:* rejected, because a plan is not a result.

### Statistics
Progress and totals use `getResultKind`. An exercise with results of several kinds lets the person choose the kind; modifiers are ignored. Old results need no setup, because repetitions are stored as such and the time of hollow and hang is their hold.

## Risks / Trade-offs
- [The change is large] → tasks 1.x change data and rules under the present screens; each later group leaves a working application.
- [Conversion loses data] → pure functions with tests on values written by the released version; old values stay until the new ones are written.
- [A phone panel over the page] → uses `shared/Dialog.tsx`, which already handles focus and scrolling.
- [Comparing 10 repetitions with 10 kg and 15 without] → accepted by the user.
