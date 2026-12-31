# Tasks

## 1. Dialogs

- [ ] 1.1 Keep the header and footer of every dialog in view and scroll only the body
  - deps: —
  - files: src/shared/Dialog.module.css, src/shared/Dialog.tsx, src/shared/Dialog.test.tsx, e2e/dialogs.spec.ts
  - spec: dialogs / all requirements
  - accept: all scenarios of dialogs, in Chromium and WebKit; the other dialogs checked in the browser at 375 and 1440 px

## 2. Statistics

- [ ] 2.1 Write finished lengths with units in the statistics and on the summary
  - deps: —
  - files: src/shared/formatDuration.ts, src/shared/formatDuration.test.ts, src/statistics/ExerciseTotalsPanel.tsx, src/statistics/WorkoutDetails.tsx, src/statistics/describeStages.ts, src/statistics/DayDetails.test.tsx, src/statistics/StatisticsPage.test.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.test.tsx, e2e/
  - spec: training-statistics / Requirement: Lengths of time with units; guided-session / Requirement: Summary
  - accept: scenarios "Length of a workout", "Full minutes", "More than an hour", "Full session", "Time with units"
- [ ] 2.2 Show the button to the current month only in other months
  - deps: —
  - files: src/statistics/MonthCalendar.tsx, src/statistics/MonthCalendar.test.tsx
  - spec: training-calendar / Requirement: Moving between months
  - accept: scenarios "Current month", "Back to the current month"
- [ ] 2.3 Put this week first on a phone
  - deps: 2.1, 2.2
  - files: src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.module.css, src/statistics/StatisticsPage.test.tsx, e2e/calendar.spec.ts
  - spec: training-statistics / Requirement: This week first on a phone
  - accept: scenarios "Open statistics on a phone", "Wide screen"; no gap between panels at 1440 px with and without a chosen day
