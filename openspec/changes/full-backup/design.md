# Design

## Context
Format version 2 (change `parameters-and-plans`) has `workouts` and `plans`. Import adds what is missing. Plans, goals and settings are in `localStorage`, workouts in IndexedDB.

## Goals / Non-Goals
**Goals:** one file that restores the application on another device; no state between old and new data after a failure.

**Non-Goals:** synchronisation.

## Decisions

### Format version 3
```ts
type Backup = {
  app: 'palaestra';
  formatVersion: 3;
  exportedAt: string;
  workouts: Workout[];
  plans: Plan[];
  workingSession: WorkingSession;
  settings: SettingsChoices & SharedParameters; // what the person changed
  language: Language;
  exerciseDefaults: PlannedExercise[];
  goals: Goal[];
  backupReminder: { isOn: boolean; handledCount: number };
  exerciseSummary: { exerciseId: ExerciseId; sessions: number; sets: number; lastDate: string }[];
};
```
Each part is checked by the parser of its own feature, which already guards `localStorage`. Here, unlike there, one wrong item refuses the whole file. Ids must be unique, names of plans too, and the plan of the working session must exist in the file. A workout may name a plan that is not in the file, because plans can be deleted.

`exerciseSummary` counts the done sets in `workouts` and is calculated again while reading; a difference means a damaged file. It is never stored on the device.
- *A checksum of the text:* rejected, because the package asks for this summary, and it is useful to people who open the file.

The last session is not a separate part, because it is the latest workout with parameters. The change `new-look` adds an optional `theme`; a missing one leaves the theme of the device.

### Two ways to import
Files of versions 1 and 2 hold no settings, so only adding is offered for them. Adding keeps today's rules. Replacing sets all parts to those of the file and removes workouts and plans that are not in it.

### Replacing is all or nothing
Keep the present `localStorage` values in memory, write the new ones, then clear and fill the workouts in one IndexedDB transaction. If any step fails, the kept values are written back. The browser frees no space in between, so a file that does not fit fails before anything is lost.
- *Writing workouts first:* rejected, because the transaction could then not be undone when `localStorage` refuses.

After replacing, the stores tell their listeners, and other tabs follow through the `storage` event and the existing message about changed workouts.

### Reminder
After a completed session is saved, `handledCount` is compared with the number of completed sessions. The offer appears on the summary when the number is a multiple of 10 and higher than `handledCount`, which is then set to it. So a refresh, deleting a workout and doing another, or opening the summary twice do not repeat it. Import and switching the reminder on set `handledCount` to the last full ten.
- *The time since the last backup:* rejected, because the package defines sessions.

## Risks / Trade-offs
- [Replacing deletes workouts] → the preview names the numbers on both sides and recommends an export.
- [A page closed in the middle of replacing leaves new settings with the old history] → the window is milliseconds long and the file can be imported again.
