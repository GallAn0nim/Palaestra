# Design

## Context
See proposal.md for the motivation. `App` holds the settings and the selection; `StartPage` builds the stages from both, and a session keeps its own stages from then on. A running or interrupted session therefore never depends on a routine.

## Goals / Non-Goals

**Goals:** routines reuse the existing selection, session and duration fields; the history format stays untouched.

**Non-Goals:** a general model of plans with order, sets or schedule.

## Decisions

### Data model
```ts
type Routine = {
  id: string;                    // UUID
  name: string;                  // trimmed, 1–40 characters
  exerciseIds: ExerciseId[];     // at least one, in catalogue order
  durations?: RoutineDurations;  // all five; absent = follows the general settings
};
```
`RoutineDurations` is `Record<DurationName, number>`. Turning own durations on copies the general values of that moment; turning them off and saving removes them.
- *Only the changed durations:* rejected, because the form would need to show for each field whether it follows the general settings.

### Storage: `localStorage`, key `routines`
A small module `src/routines/routineStore.ts` reads, validates and writes the list and tells its listeners about changes, as `workoutStore` does. Other tabs are followed through the `storage` event, so a write always starts from the current list. When the browser refuses to store, the list lives in memory and the existing notice says so. Each routine is checked separately: a damaged one is left out, unknown exercises are dropped, and a routine without any known exercise is left out.
- *IndexedDB:* one transaction with the workouts on import, but a new database version, asynchronous loading on the start page and a harder upgrade with several tabs, for a few short records.
- *Inside the settings:* rejected, because restoring the defaults and import have other rules for them.

### The chosen routine is stored next to the selection
`useSelection` also keeps the id of the chosen routine, under its own key `chosenRoutine`, so the stored selection keeps its format. Choosing a routine sets both. Toggling an exercise keeps the routine; a preset, the suggestion and Clear end the choice. An id without a routine counts as no choice.
- *Comparing exercises, as for presets:* rejected, because two routines may have the same exercises and because the user decided that changing exercises keeps the durations of the routine.

Saving an edited routine that is chosen selects its new exercises. Deleting it ends the choice and leaves the exercises selected. Both are done in `App`, where the two states meet.

### One function gives the durations of a session
`getSessionSettings(settings, routine)` in `src/routines/` returns the general settings with the durations of the routine on top. The start page uses it for the stages, the estimate, the plan and the exercise details.

### Rest in the session plan
With a routine that has own durations, the plan shows its rest as text. Otherwise the field works as today and changes the general setting.
- *Editing the routine from the plan:* rejected, because a change for one session would silently change the routine.

### Page with a list, form in a dialog
The address is `#/routines`. The form uses `shared/Dialog.tsx`, as adding a workout does, with two sections: name and settings, then exercises by group. `DurationField` and `NumberField` get a disabled state for durations that follow the general settings. Deleting asks first, in a dialog that names the routine.
- *Own address for the form:* rejected, because it needs rules for unknown ids and for leaving with unsaved changes.
- *Delete with undo, as for workouts:* rejected, because `App` would need a second kind of message, for a rare action.

### Backup stays in format version 1
The file gets an optional `routines` list. A missing list means no routines; a wrong one makes the whole file damaged. Import writes the routines first, which can fail only at once, then the workouts in one transaction; if that fails, the previous routines are restored.
- *Format version 2:* rejected, because an older version of the application would refuse the whole file, although it can read the workouts.

### One setting hides the weekly targets
`hasWeeklyTargets`, off by default, in the general settings. Each of the three places checks it and renders nothing; the calculations stay unchanged. On wide screens the remaining statistics panels close the gap in the grid.
- *Removing the code:* rejected, because the user wants to be able to show the targets again.

### Header on a narrow phone
Three links, the logo and the settings button do not fit next to the name of the application at 375 px, so the name is hidden visually at that width. The logo link keeps an accessible name.
- *Navigation at the bottom:* rejected, because the start bar is there.

## Risks / Trade-offs
- [Two tabs change routines in the same moment] → the last one wins; the `storage` event makes this window very short.
- [A file with routines is imported in an older version] → the routines are ignored without a message; importing again after the update adds them.
- [Someone used the weekly targets and misses them after the update] → the switch is in the settings and nothing is deleted.

## Migration Plan
No stored data is converted. After a rollback, the stored routines and the new setting are ignored.
