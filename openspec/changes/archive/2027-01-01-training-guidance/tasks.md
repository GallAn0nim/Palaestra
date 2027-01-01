# Tasks

## 1. Shared base

- [x] 1.1 Move the progress of the week to `src/week/` and the calendar day functions to `src/shared/`, without a change of behaviour
  - deps: —
  - files: src/week/, src/shared/calendarDays.ts, src/shared/calendarDays.test.ts, src/statistics/
  - spec: training-statistics / Requirement: This week against the targets (unchanged)
  - accept: all existing tests pass with changed imports only
- [x] 1.2 Change the default preparation time to 10 seconds
  - deps: —
  - files: src/settings/settings.ts, src/settings/settings.test.ts, src/app/App.test.tsx, src/session/SessionPage.test.tsx, src/session/buildStages.test.ts, e2e/
  - spec: app-settings / Requirement: Adjustable durations
  - accept: scenarios "Preparation never changed", "Own preparation time" and the existing ones

## 2. Start page

- [x] 2.1 Add the function that suggests a group
  - deps: 1.1
  - files: src/week/suggestGroup.ts, src/week/suggestGroup.test.ts
  - spec: weekly-guidance / Requirement: Suggestion for today
  - accept: scenarios "Most missing days", "Equal numbers", "Already done today", "All targets reached"
- [x] 2.2 Show the progress of the week and the suggestion on the start page
  - deps: 2.1
  - files: src/training/WeekGuide.tsx, src/training/WeekGuide.module.css, src/training/WeekGuide.test.tsx, src/training/StartPage.tsx, src/training/StartPage.module.css, src/training/StartPage.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/guidance.spec.ts
  - spec: weekly-guidance / Requirements: Progress of the week on the start page, Suggestion for today
  - accept: scenarios "Middle of the week", "First visit", "History cannot be read", "New week", "Accept", "Ignore"; checked at 375 and 1440 px
- [x] 2.3 Show the estimated time in the start bar
  - deps: 2.2
  - files: src/training/StartBar.tsx, src/training/StartBar.module.css, src/training/PlanPanel.tsx, src/training/StartPage.test.tsx, src/session/buildStages.ts, src/session/buildStages.test.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/selection.spec.ts
  - spec: exercise-library / Requirement: Start bar on a phone
  - accept: scenarios "Mobility", "Strength", "Nothing selected", "Narrow screen"

## 3. Breaks

- [x] 3.1 Add the session event that makes the current break longer
  - deps: 1.2
  - files: src/session/sessionReducer.ts, src/session/sessionReducer.test.ts, src/session/settings.ts, src/session/useSession.ts, src/history/sessionSnapshot.test.ts
  - spec: guided-session / Requirement: More time in a break; session-recovery / Requirement: Resuming
  - accept: scenarios "Longer rest" of both requirements, "Twice", "Too late", "Phone locked in a longer rest", "Resume after an hour", "Settings changed in between"; no effect while paused
- [x] 3.2 Show three equal buttons in a break
  - deps: 2.3, 3.1
  - files: src/session/SessionPage.tsx, src/session/SessionPage.module.css, src/session/SessionPage.test.tsx, src/session/describeStage.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/session.spec.ts, e2e/reps.spec.ts, e2e/recovery.spec.ts
  - spec: guided-session / Requirements: More time in a break, Calm controls in a break
  - accept: scenario "Rest after push-ups on a phone" in both languages; adding time is unavailable while paused

## 4. Summary and streaks

- [x] 4.1 Add the functions for the comparison with the last time and for records
  - deps: —
  - files: src/session/compareResults.ts, src/session/compareResults.test.ts
  - spec: guided-session / Requirements: Comparison with the last time, Records
  - accept: all scenarios of both requirements that do not concern the screen
- [x] 4.2 Show the comparison, records and the progress of the week on the summary
  - deps: 1.1, 3.2, 4.1
  - files: src/session/SummaryPage.tsx, src/session/SummaryPage.module.css, src/session/SummaryPage.test.tsx, src/session/SessionResults.tsx, src/session/SessionResults.module.css, src/session/SessionPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/guidance.spec.ts
  - spec: guided-session / Requirements: Comparison with the last time, Records; weekly-guidance / Requirement: Progress of the week on the summary
  - accept: scenarios "Correction", "Nothing to compare", "Target reached", "Past midnight on Sunday", "Not saved"; checked at 375 and 1440 px
- [x] 4.3 Say what is missing when there is no streak
  - deps: 1.1, 4.2
  - files: src/week/, src/statistics/WeekPanel.tsx, src/statistics/WeekPanel.module.css, src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.test.tsx, src/i18n/pl.ts, src/i18n/en.ts
  - spec: training-statistics / Requirement: Weeks on target
  - accept: scenarios "No row yet", "Too late this week" and the existing ones
