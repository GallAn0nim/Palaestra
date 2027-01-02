# Tasks

Each task is verified by its tests and by `npm run check`; tasks that change a screen also by `npm run e2e`. Every task that adds a text adds it in Polish and English (`src/i18n/pl.ts`, `src/i18n/en.ts`).

## 1. Data and rules

- [ ] 1.1 Add the types of parameters and setup, their limits, units, validation and texts
  - deps: —
  - files: src/parameters/parameters.ts, src/parameters/parseSetup.ts, src/parameters/parseSetup.test.ts, src/parameters/units.ts, src/parameters/units.test.ts, src/parameters/describeParameters.ts, src/parameters/describeParameters.test.ts, src/parameters/settings.ts, src/i18n/pl.ts, src/i18n/en.ts
  - spec: exercise-parameters / Requirements: Target of a set, Units of time and distance, Modifiers
  - accept: scenarios "Repetitions", "To failure", "Two sides", "Kilometres to metres", "Seconds to minutes", "Comma and point", "Bands without a description"; values outside the limits are refused
- [ ] 1.2 Add base parameters, search words and result kinds to the catalogue, next to the present fields
  - deps: 1.1
  - files: src/exercises/exercises.ts, src/exercises/exercises.test.ts, src/exercises/exerciseTexts.ts, src/exercises/searchExercises.ts, src/exercises/searchExercises.test.ts, src/parameters/getResultKind.ts, src/parameters/getResultKind.test.ts, src/i18n/pl.ts, src/i18n/en.ts
  - spec: exercise-library / Requirements: Exercise catalogue, Search and filter; exercise-results / Requirement: Kind of result
  - accept: base values as in the design; scenarios "Synonym without accents", "Hold with a limit"
- [ ] 1.3 Add shared parameters, own defaults and their order, with the conversion of old settings
  - deps: 1.2
  - files: src/parameters/getDefaultParameters.ts, src/parameters/getDefaultParameters.test.ts, src/parameters/defaultsStore.ts, src/parameters/defaultsStore.test.ts, src/settings/settings.ts, src/settings/settings.test.ts, src/settings/useSettings.ts
  - spec: exercise-defaults / Requirements: Parameters of a newly added exercise, Own defaults of an exercise, Shared parameters; app-settings / Requirement: Preparation and shared rests
  - accept: scenarios "Own defaults win over shared ones", "Only the shared sets", "Shared target to failure", "Damaged defaults", "Kept after the update"
- [ ] 1.4 Add plans and the working session with their stores, rules and the conversion of routines and the selection
  - deps: 1.3
  - files: src/plans/plan.ts, src/plans/parsePlan.ts, src/plans/parsePlan.test.ts, src/plans/planStore.ts, src/plans/planStore.test.ts, src/plans/planName.ts, src/plans/planName.test.ts, src/plans/convertRoutines.ts, src/plans/convertRoutines.test.ts, src/plans/usePlans.ts, src/training/workingSession.ts, src/training/workingSession.test.ts, src/training/useWorkingSession.ts
  - spec: training-plans / Requirements: Plans are remembered, Routines become plans, Changes for today, Replacing the working session; exercise-library / Requirements: Group buttons, Groups and plans, Selection is remembered
  - accept: scenarios "Routine with own durations", "Two routines with one name", "Chosen routine", "Damaged plan", "Changed back", "Own selection", "Group only" as tests of the rules; conversion tested on values written by the released version

## 2. Session and history

- [ ] 2.1 Build stages, breaks and the estimate from a setup
  - deps: 1.2
  - files: src/session/buildStages.ts, src/session/buildStages.test.ts, src/session/types.ts, src/session/describeStage.ts, src/session/sessionReducer.ts, src/session/sessionReducer.test.ts
  - spec: guided-session / Requirements: Stages of a session, Breaks of a session, Timing of a set
  - accept: all scenarios of these requirements
- [ ] 2.2 Keep the setup, the plan, the end time and the distance in workouts and in the unfinished session
  - deps: 1.1, 2.1
  - files: src/history/workout.ts, src/history/parseWorkout.ts, src/history/parseWorkout.test.ts, src/history/createWorkout.ts, src/history/createWorkout.test.ts, src/history/sessionSnapshot.ts, src/history/sessionSnapshot.test.ts, src/history/workoutStore.test.ts, src/history/fixtures/
  - spec: workout-history / Requirements: Saved details, History survives updates; session-recovery / Requirement: Resuming; training-plans / Requirement: Workouts remember their plan
  - accept: scenarios "Planned and done", "Defaults changed later", "Workouts without parameters", "Interrupted before the update"
- [ ] 2.3 Backup format version 2 with plans and the new workouts, reading version 1
  - deps: 1.4, 2.2
  - files: src/backup/backupFile.ts, src/backup/backupFile.test.ts, src/backup/fixtures/, src/backup/BackupSection.tsx, src/backup/BackupSection.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/backup.spec.ts
  - spec: history-backup / Requirements: Older backups stay usable, Import adds missing routines, Wrong files are refused (unchanged; they must keep holding with plans)
  - accept: a file of version 1 with routines gives plans; a file of version 2 comes back the same; an imported plan whose name is taken gets a number

## 3. Screens

- [ ] 3.1 Add the form of parameters and the form of rests
  - deps: 1.3
  - files: src/parameters/ParametersDialog.tsx, src/parameters/ParametersDialog.module.css, src/parameters/ParametersDialog.test.tsx, src/parameters/TargetFields.tsx, src/parameters/ModifierFields.tsx, src/parameters/RestsDialog.tsx, src/parameters/RestsDialog.test.tsx, src/shared/DecimalField.tsx, src/shared/DecimalField.module.css, src/shared/DecimalField.test.tsx, src/i18n/pl.ts, src/i18n/en.ts
  - spec: exercise-parameters / Requirements: Editing parameters, Rests, Correct input
  - accept: all scenarios of these requirements that concern the forms, and "Weight only once"; checked at 375 and 1440 px in both languages
- [ ] 3.2 Rebuild the start page on the working session, and start sessions from it
  - deps: 1.4, 2.1, 2.2, 3.1
  - files: src/training/, src/routines/moveExercise.ts, src/routines/dragPosition.ts, src/routines/useExerciseDrag.ts, src/shared/moveItem.ts, src/shared/dragPosition.ts, src/shared/useItemDrag.ts, src/app/App.tsx, src/app/App.test.tsx, src/week/, src/i18n/pl.ts, src/i18n/en.ts, e2e/selection.spec.ts, e2e/session.spec.ts
  - spec: exercise-library / all requirements; training-plans / Requirements: Choosing a plan for today, Changes for today, Replacing the working session
  - accept: all scenarios of these requirements except "Plan edited meanwhile" and "Own changes survive an edit"; checked at 375 and 1440 px in both languages
- [ ] 3.3 Add the library, the details and the editor of plans, and remove routines
  - deps: 3.2
  - files: src/plans/, src/routines/ (removed), src/app/App.tsx, src/app/pages.ts, src/app/Header.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/routines.spec.ts (removed), e2e/plans.spec.ts
  - spec: training-plans / Requirements: Library of plans, Details of a plan, Creating and editing a plan, Leaving the editor, Duplicating a plan, Deleting a plan, Starting a plan from the library, Changes for today; workout-routines / all (removed)
  - accept: all scenarios of these requirements; drag and keyboard order work in the editor
- [ ] 3.4 Add the Exercises page and the Settings page, and the header with five pages
  - deps: 3.3
  - files: src/defaults/ExercisesPage.tsx, src/defaults/ExercisesPage.module.css, src/defaults/ExercisesPage.test.tsx, src/settings/SettingsPage.tsx, src/settings/SettingsPage.module.css, src/settings/SettingsPage.test.tsx, src/settings/SettingsDialog.tsx (removed), src/settings/SettingsDialog.module.css (removed), src/settings/SettingsDialog.test.tsx (removed), src/settings/SharedParametersDialog.tsx, src/settings/SharedParametersDialog.test.tsx, src/app/Header.tsx, src/app/Header.module.css, src/app/pages.ts, src/app/App.tsx, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/smoke.spec.ts, e2e/dialogs.spec.ts, e2e/defaults.spec.ts, e2e/showWeeklyTargets.ts
  - spec: exercise-defaults / Requirements: Exercises page, Own defaults of an exercise, Restoring the base, Shared parameters; app-settings / all requirements; app-navigation / Requirement: Five pages in the header
  - accept: all scenarios of these requirements; header checked at 375 px in both languages
- [ ] 3.5 Show targets and modifiers in the session, ask for repetitions and distance, add the focus mode
  - deps: 3.2
  - files: src/session/SessionPage.tsx, src/session/SessionPage.module.css, src/session/SessionPage.test.tsx, src/session/SetRepPicker.tsx, src/session/SetDistance.tsx, src/session/SetDistance.test.tsx, src/session/StageQueue.tsx, src/history/RepPicker.tsx, src/history/suggestReps.ts, src/history/suggestReps.test.ts, src/history/UnfinishedSession.tsx, src/history/UnfinishedSession.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/session.spec.ts, e2e/reps.spec.ts, e2e/recovery.spec.ts
  - spec: guided-session / Requirements: Timing of a set, Focus mode; rep-logging / Requirements: Question after a set, First buttons; exercise-results / Requirement: Recording a distance; session-recovery / Requirement: Choice after an interruption; app-settings / Requirement: No settings change during a session
  - accept: all scenarios of these requirements that concern the running session
- [ ] 3.6 Summary with every kind of result, comparison, records and saving as a plan
  - deps: 3.3, 3.5
  - files: src/session/SummaryPage.tsx, src/session/SummaryPage.module.css, src/session/SummaryPage.test.tsx, src/session/SessionResults.tsx, src/session/compareResults.ts, src/session/compareResults.test.ts, src/plans/SavePlanDialog.tsx, src/plans/SavePlanDialog.test.tsx, src/plans/LastSessionDialog.tsx, src/plans/LastSessionDialog.test.tsx, src/training/StartPage.tsx, src/plans/PlansPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/plans.spec.ts
  - spec: guided-session / Requirements: Comparison with the last time, Records; exercise-results / Requirement: Recording a distance; training-plans / Requirement: Three ways to save a plan
  - accept: all scenarios of these requirements

## 4. Statistics

- [ ] 4.1 Show distance, targets and the plan in the statistics, and progress for each kind of result
  - deps: 2.2, 3.4
  - files: src/statistics/progress.ts, src/statistics/progress.test.ts, src/statistics/totals.ts, src/statistics/totals.test.ts, src/statistics/summarizeExercises.ts, src/statistics/describeStages.ts, src/statistics/ProgressPanel.tsx, src/statistics/ProgressPanel.test.tsx, src/statistics/ExerciseTotalsPanel.tsx, src/statistics/WorkoutDetails.tsx, src/statistics/DayDetails.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/calendar.spec.ts
  - spec: exercise-results / Requirement: Results of every kind in the statistics; training-plans / Requirement: Workouts remember their plan
  - accept: all scenarios of these requirements
- [ ] 4.2 Add workouts by hand with the default parameters
  - deps: 4.1
  - files: src/statistics/AddWorkoutDialog.tsx, src/statistics/AddWorkoutDialog.test.tsx, src/statistics/ExerciseRow.tsx, src/statistics/createManualWorkout.ts, src/statistics/createManualWorkout.test.ts, src/statistics/manualEntry.ts, src/statistics/useManualEntry.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/corrections.spec.ts
  - spec: history-corrections / Requirement: Adding a workout by hand
  - accept: all scenarios of this requirement

## 5. Finish

- [ ] 5.1 Remove what nothing uses any more and check the whole flow and the update from the released version
  - deps: 2.3, 3.6, 4.2
  - files: src/exercises/exercises.ts, src/exercises/describeLength.ts, src/settings/settings.ts, src/settings/DurationField.tsx, e2e/update.spec.ts, e2e/offline.spec.ts, e2e/network.spec.ts
  - spec: training-plans / Requirement: Routines become plans; app-settings / Requirement: Preparation and shared rests
  - accept: an end-to-end test starts with stored data of the released version and finds plans, settings, selection and history; a whole session works offline
