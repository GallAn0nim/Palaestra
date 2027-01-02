# Tasks

Each task is verified by its tests, by `npm run check` and `npm run e2e`, and by looking at the changed screens at 375 and 1440 px in both themes.

## 1. Exercises

- [ ] 1.1 Cut the pictures of the exercises and show them on the cards, with the figure as the fallback. Only after the user confirmed the right to publish them and provided the package
  - deps: —
  - files: src/pictures/, src/figures/ExercisePicture.tsx, src/figures/ExercisePicture.module.css, src/figures/ExercisePicture.test.tsx, src/training/ExerciseCard.tsx, src/defaults/ExercisesPage.tsx, src/plans/PlanDetails.tsx, vite.config.ts, e2e/illustrations.spec.ts, e2e/offline.spec.ts
  - spec: exercise-illustrations / Requirements: Sculptures on the cards, Every exercise is illustrated
  - accept: all scenarios of these requirements; no picture above 60 kB and all together at most 1.5 MB

## 2. Plans and heads

- [ ] 2.1 Add covers to plans, their choice in the editor and the bust in the page heads
  - deps: 1.1
  - files: src/pictures/, src/plans/, src/shared/PageHead.tsx, src/shared/PageHead.module.css, src/training/StartPage.tsx, src/defaults/ExercisesPage.tsx, src/settings/SettingsPage.tsx, src/backup/parseBackup.test.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/plans.spec.ts, e2e/backup.spec.ts
  - spec: plan-covers / all requirements
  - accept: all scenarios of these requirements
