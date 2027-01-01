# Tasks

Each task is verified by its tests and by `npm run check`; tasks that change a screen also by `npm run e2e`.

## 1. Header and weekly targets

- [ ] 1.1 Make the logo a link to the start page
  - deps: —
  - files: src/app/Header.tsx, src/app/Header.module.css, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/smoke.spec.ts
  - spec: app-navigation / Requirement: Logo leads to the start page
  - accept: scenarios "From the statistics", "Unfinished workout"; works with the keyboard
- [ ] 1.2 Add the switch for the weekly targets and hide them on the start page, the summary and the statistics
  - deps: 1.1
  - files: src/settings/settings.ts, src/settings/settings.test.ts, src/settings/SettingsDialog.tsx, src/settings/SettingsDialog.test.tsx, src/app/App.tsx, src/app/App.test.tsx, src/training/StartPage.tsx, src/training/StartPage.test.tsx, src/session/SessionPage.tsx, src/session/SessionPage.test.tsx, src/session/SummaryPage.test.tsx, src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.module.css, src/statistics/StatisticsPage.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/guidance.spec.ts, e2e/calendar.spec.ts, e2e/corrections.spec.ts
  - spec: app-settings / Requirements: Switch for the weekly targets, Restore defaults; weekly-guidance / all modified requirements; training-statistics / all modified requirements
  - accept: scenarios "Never switched", "Switch on", "Return the next day" and every "Switched off"; existing scenarios of the targets pass with the switch on; statistics checked at 375 and 1440 px in both states

## 2. Routines

- [ ] 2.1 Add the routine type, its validation, the store and the durations of a session
  - deps: 1.2
  - files: src/routines/routine.ts, src/routines/parseRoutine.ts, src/routines/parseRoutine.test.ts, src/routines/routineStore.ts, src/routines/routineStore.test.ts, src/routines/useRoutines.ts, src/routines/getSessionSettings.ts, src/routines/getSessionSettings.test.ts, src/settings/settings.ts, src/shared/storage.ts, src/shared/storage.test.ts
  - spec: workout-routines / Requirements: Routines are remembered, Settings of a routine
  - accept: scenarios "Return the next day", "Damaged routine", "Storage is not available", "General settings", "Own settings"; a change in another tab reaches the list
- [ ] 2.2 Add the Routines page with the list, the form and deleting
  - deps: 2.1
  - files: src/routines/RoutinesPage.tsx, src/routines/RoutinesPage.module.css, src/routines/RoutinesPage.test.tsx, src/routines/RoutineDialog.tsx, src/routines/RoutineDialog.module.css, src/routines/RoutineDialog.test.tsx, src/routines/DeleteQuestion.tsx, src/settings/DurationField.tsx, src/shared/NumberField.tsx, src/shared/NumberField.module.css, src/shared/NumberField.test.tsx, src/app/pages.ts, src/app/Header.tsx, src/app/Header.module.css, src/app/App.tsx, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/routines.spec.ts
  - spec: workout-routines / Requirements: List of routines, Adding and editing a routine, Settings of a routine, Deleting a routine; app-navigation / Requirement: Pages in the header
  - accept: all scenarios of these requirements except "Chosen routine"; header and form checked at 375 and 1440 px in both languages
- [ ] 2.3 Choose a routine on the start page and train with it
  - deps: 2.2
  - files: src/training/RoutineChoice.tsx, src/training/RoutineChoice.module.css, src/training/RoutineChoice.test.tsx, src/training/StartPage.tsx, src/training/StartPage.test.tsx, src/training/PlanPanel.tsx, src/training/PlanPanel.module.css, src/training/PresetBar.tsx, src/training/WeekGuide.tsx, src/training/WeekGuide.test.tsx, src/training/useSelection.ts, src/training/selection.ts, src/app/App.tsx, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/routines.spec.ts, e2e/selection.spec.ts
  - spec: workout-routines / Requirements: Choosing a routine for a session, Changing the exercises before the start, Deleting a routine, Workouts do not depend on routines; exercise-library / Requirements: Presets, Session plan; app-settings / Requirement: Adjustable durations
  - accept: all scenarios of the first two requirements, "Chosen routine", "Delete after training", "Same exercises", "Interrupted session", "Routine with the same exercises", "Routine with own rest", "Routine with the general settings"; checked at 375 and 1440 px

## 3. Backup

- [ ] 3.1 Export and import routines
  - deps: 2.1, 2.2
  - files: src/backup/backupFile.ts, src/backup/backupFile.test.ts, src/backup/BackupSection.tsx, src/backup/BackupSection.test.tsx, src/backup/ImportButton.tsx, src/routines/routineStore.ts, src/routines/routineStore.test.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/backup.spec.ts
  - spec: history-backup / all added and modified requirements
  - accept: scenarios "Only routines", "Empty history", "Another device", "Routine changed on this device", "Deleted routine", "Same name", "Damaged routine", "Backup without routines", "Storage fails during import", "Different settings"; the fixture `version-1.json` is unchanged and still imports
