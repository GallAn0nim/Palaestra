# Tasks

## 1. Presets

- [x] 1.1 Make the presets add and remove their exercises
  - deps: —
  - files: src/training/selection.ts, src/training/selection.test.ts, src/training/PresetBar.tsx, src/training/StartPage.tsx, src/training/StartPage.test.tsx, src/training/WeekGuide.tsx, src/training/WeekGuide.test.tsx, src/app/App.test.tsx, e2e/
  - spec: exercise-library / Requirement: Presets add and remove groups; weekly-guidance / Requirement: Suggestion for today; workout-routines / Requirement: Changing the exercises before the start
  - accept: all scenarios of these requirements; the marked buttons checked in the browser at 375 and 1440 px

## 2. Routines

- [x] 2.1 Switch a chosen routine off with a second click
  - deps: 1.1
  - files: src/training/RoutineChoice.tsx, src/training/StartPage.tsx, src/training/RoutineChoice.test.tsx, src/app/App.test.tsx
  - spec: workout-routines / Requirement: Choosing a routine for a session; workout-routines / Requirement: Changing the exercises before the start
  - accept: scenarios "Chosen routine is clicked again", "Back to the routine", "Choose and start"
