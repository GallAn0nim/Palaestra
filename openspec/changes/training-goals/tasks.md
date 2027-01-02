# Tasks

Each task is verified by its tests and by `npm run check`; tasks that change a screen also by `npm run e2e`. Every text exists in Polish and English.

## 1. Rules

- [ ] 1.1 Add goals with validation, their store and the conversion of the former targets
  - deps: —
  - files: src/goals/goal.ts, src/goals/parseGoal.ts, src/goals/parseGoal.test.ts, src/goals/goalStore.ts, src/goals/goalStore.test.ts, src/goals/useGoals.ts, src/goals/settings.ts
  - spec: training-goals / Requirements: Own goals, Goals are remembered
  - accept: scenarios "Same goal again", "Wrong number" as rules, "Targets were on", "Targets were off", "Damaged goal"
- [ ] 1.2 Count sessions, weeks in a row and the suggestion from goals
  - deps: 1.1
  - files: src/goals/countSessions.ts, src/goals/countSessions.test.ts, src/goals/weeksInRow.ts, src/goals/weeksInRow.test.ts, src/goals/suggestGroup.ts, src/goals/suggestGroup.test.ts, src/goals/useToday.ts, src/shared/calendarDays.ts, src/shared/calendarDays.test.ts
  - spec: training-goals / Requirements: Counting sessions, Periods; training-statistics / Requirement: Weeks with all goals reached; weekly-guidance / Requirement: Suggestion from own goals
  - accept: all scenarios of these requirements as tests of the rules

## 2. Screens

- [ ] 2.1 Manage goals in the settings
  - deps: 1.2
  - files: src/goals/GoalsSection.tsx, src/goals/GoalsSection.module.css, src/goals/GoalsSection.test.tsx, src/goals/GoalDialog.tsx, src/goals/GoalDialog.test.tsx, src/goals/GoalProgress.tsx, src/goals/GoalProgress.module.css, src/settings/SettingsPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/goals.spec.ts
  - spec: training-goals / Requirements: Own goals, Deleting a goal, Showing the progress
  - accept: all scenarios of the first two requirements; checked at 375 and 1440 px in both languages
- [ ] 2.2 Show goals and the suggestion on the start page and the summary
  - deps: 2.1
  - files: src/training/WeekGuide.tsx, src/training/WeekGuide.module.css, src/training/WeekGuide.test.tsx, src/training/StartPage.tsx, src/training/StartPage.test.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.test.tsx, src/session/SessionPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/guidance.spec.ts
  - spec: training-goals / Requirement: Showing the progress; weekly-guidance / Requirement: Suggestion from own goals
  - accept: all scenarios of these requirements
- [ ] 2.3 Show goals and the row of weeks in the statistics, and remove the fixed targets
  - deps: 2.2
  - files: src/statistics/WeekPanel.tsx (removed), src/statistics/WeekPanel.module.css (removed), src/statistics/GoalsPanel.tsx, src/statistics/GoalsPanel.module.css, src/statistics/StatisticsPage.tsx, src/statistics/StatisticsPage.module.css, src/statistics/StatisticsPage.test.tsx, src/statistics/monthMarks.ts, src/statistics/MonthCalendar.tsx, src/goals/GroupMark.tsx, src/goals/GroupMark.module.css, src/week/ (removed), src/exercises/exercises.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/calendar.spec.ts, e2e/corrections.spec.ts, e2e/showWeeklyTargets.ts
  - spec: training-statistics / all changed requirements
  - accept: all scenarios of these requirements
