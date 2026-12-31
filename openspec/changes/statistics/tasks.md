# Tasks

## 1. Calculations

- [ ] 1.1 Add functions for days and weeks, the marks of a month, week progress and streaks
  - deps: —
  - files: src/statistics/calendarDays.ts, src/statistics/calendarDays.test.ts, src/statistics/monthMarks.ts, src/statistics/monthMarks.test.ts, src/statistics/weeklyTargets.ts, src/statistics/weeklyTargets.test.ts, src/statistics/settings.ts, src/exercises/
  - spec: training-statistics / Requirements: This week against the targets, Walks and the cardio target, Weeks on target; training-calendar / Requirement: Month calendar
  - accept: all scenarios of these requirements, plus both changes between winter and summer time
- [ ] 1.2 Add functions for totals of a month, totals per exercise and progress series
  - deps: —
  - files: src/statistics/totals.ts, src/statistics/totals.test.ts, src/statistics/progress.ts, src/statistics/progress.test.ts
  - spec: training-statistics / Requirements: Totals of the month, Totals per exercise, Progress of an exercise
  - accept: scenarios "Push-ups", "Partial workouts count", "Several workouts", "Not enough data"

## 2. Statistics page

- [ ] 2.1 Add the page, its navigation entry and address, the calendar and the details of a day, with loading, empty and error states
  - deps: 1.1
  - files: src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.module.css, src/statistics/StatisticsPage.test.tsx, src/statistics/MonthCalendar.tsx, src/statistics/MonthCalendar.module.css, src/statistics/MonthCalendar.test.tsx, src/statistics/DayDetails.tsx, src/statistics/DayDetails.module.css, src/statistics/DayDetails.test.tsx, src/statistics/useStatisticsAddress.ts, src/app/, src/shared/tokens.css, src/i18n/pl.ts, src/i18n/en.ts, e2e/calendar.spec.ts
  - spec: training-calendar / all requirements
  - accept: all scenarios of training-calendar; checked in the browser at both widths
- [ ] 2.2 Add week progress, streaks, totals and the progress chart to the page
  - deps: 1.2, 2.1
  - files: src/statistics/WeekProgress.tsx, src/statistics/WeekProgress.module.css, src/statistics/Totals.tsx, src/statistics/Totals.module.css, src/statistics/ProgressChart.tsx, src/statistics/ProgressChart.module.css, src/statistics/ProgressChart.test.tsx, src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.module.css, src/statistics/StatisticsPage.test.tsx, src/i18n/pl.ts, src/i18n/en.ts
  - spec: training-statistics / all requirements
  - accept: scenarios "Another month", "Several workouts", "Not enough data", "More than the target"; values of the chart are available as text

## 3. Corrections

- [ ] 3.1 Add deleting a workout with undo
  - deps: 2.2
  - files: src/statistics/DayDetails.tsx, src/statistics/DayDetails.module.css, src/statistics/DayDetails.test.tsx, src/statistics/StatisticsPage.tsx, src/shared/, src/i18n/pl.ts, src/i18n/en.ts, e2e/corrections.spec.ts
  - spec: history-corrections / Requirement: Deleting a workout; training-statistics / Requirement: Always up to date
  - accept: scenarios "Undo", "One of two workouts", "Deleting fails", "Delete a workout"
- [ ] 3.2 Add the form for a workout added by hand
  - deps: 3.1
  - files: src/statistics/AddWorkoutDialog.tsx, src/statistics/AddWorkoutDialog.module.css, src/statistics/AddWorkoutDialog.test.tsx, src/statistics/createManualWorkout.ts, src/statistics/createManualWorkout.test.ts, src/statistics/StatisticsPage.tsx, src/statistics/DayDetails.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/corrections.spec.ts
  - spec: history-corrections / Requirements: Adding a workout by hand, Correct input
  - accept: all scenarios of these requirements
