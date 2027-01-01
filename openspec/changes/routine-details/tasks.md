# Tasks

## 1. Order

- [ ] 1.1 Keep the order of a routine in its data, the form, the session plan and the session, verified by unit and component tests
  - deps: —
  - files: src/routines/routine.ts, src/routines/orderExercises.ts, src/routines/orderExercises.test.ts, src/routines/parseRoutine.ts, src/routines/parseRoutine.test.ts, src/routines/RoutineDialog.tsx, src/routines/RoutineDialog.test.tsx, src/training/StartPage.tsx, src/training/StartPage.test.tsx, src/app/App.test.tsx, src/backup/backupFile.test.ts, e2e/backup.spec.ts
  - spec: workout-routines / Requirement: Adding and editing a routine; workout-routines / Requirement: Changing the exercises before the start; exercise-library / Requirement: Session plan; guided-session / Requirement: Order of stages; history-backup / Requirement: Import adds missing routines
  - accept: all scenarios of these requirements; routines stored by the published version keep their order

## 2. Details

- [ ] 2.1 Add the page with the details of a routine, verified by component and end-to-end tests
  - deps: 1.1
  - files: src/routines/RoutinesPage.tsx, src/routines/RoutinesPage.module.css, src/routines/RoutinesPage.test.tsx, src/routines/RoutineDetails.tsx, src/routines/RoutineDetails.module.css, src/routines/RoutineDetails.test.tsx, src/routines/routinesAddress.ts, src/routines/routinesAddress.test.ts, src/app/App.tsx, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/routines.spec.ts
  - spec: workout-routines / Requirement: List of routines; workout-routines / Requirement: Details of a routine
  - accept: all scenarios of these requirements; checked in the browser at 375 and 1440 px in both languages

- [ ] 2.2 Move exercises with buttons, verified by component and end-to-end tests
  - deps: 2.1
  - files: src/routines/RoutineDetails.tsx, src/routines/RoutineDetails.module.css, src/routines/RoutineDetails.test.tsx, src/routines/moveExercise.ts, src/routines/moveExercise.test.ts, src/shared/Icon.tsx, src/app/App.tsx, src/app/App.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/routines.spec.ts
  - spec: workout-routines / Requirement: Order of the exercises in a routine
  - accept: all scenarios of this requirement; touch targets of at least 44 × 44 px

## 3. Dragging

- [ ] 3.1 Drag exercises by a handle, verified by end-to-end tests with a mouse and with touch
  - deps: 2.2
  - files: src/routines/useExerciseDrag.ts, src/routines/RoutineDetails.tsx, src/routines/RoutineDetails.module.css, src/routines/RoutineDetails.test.tsx, src/shared/Icon.tsx, e2e/routines.spec.ts
  - spec: workout-routines / Requirement: Dragging exercises
  - accept: all scenarios of this requirement; the user tries dragging and scrolling on an Android phone before the merge
