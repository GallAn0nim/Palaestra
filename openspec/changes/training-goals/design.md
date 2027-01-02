# Design

## Context
`src/week/` calculates the days of a week per group against `WEEKLY_TARGET_DAYS`. The start page, the summary and the statistics use it behind the switch `hasWeeklyTargets`.

## Goals / Non-Goals
**Goals:** one function that counts any goal on any day, used by all screens.

**Non-Goals:** storing progress or keeping earlier versions of goals.

## Decisions

### Goal
```ts
type Goal = {
  id: string; // UUID
  scope: { kind: 'group'; group: Group } | { kind: 'exercise'; exerciseId: ExerciseId };
  period: 'day' | 'week' | 'month';
  sessions: number; // 1–99
};
```
Scope and period together are unique. Goals are a list in `localStorage`, checked one by one, and followed in other tabs like plans.
- *Inside the settings:* rejected, because restoring the default settings must not delete goals.

### Counting
`countSessions(goal, workouts, day)` counts workouts with `status: 'complete'`, a `date` in the period of `day`, and at least one done stage of the group or exercise. Periods are calculated on calendar days with `shared/calendarDays.ts`.
- *The end of the session, as in the package:* rejected, because a workout past midnight would be on Sunday in the calendar and on Monday in the goals.
- *Counting partial sessions, as today:* rejected by the user's choice to follow the package.

### Weeks in a row
A week counts when every present weekly goal was reached in it. Without weekly goals nothing is shown. Because several sessions may be done in one day, a week is never "too late" before it ends, so that message disappears.
- *Remembering the goals of each week:* rejected, because it adds data to store, back up and convert for a detail.

### Suggestion
Only weekly goals of groups take part. The order of the rule stays: most missing, then strength, mobility, cardio; groups with a counted session today are left out. Accepting works like a group button after a plan: a new session with that group, after the usual question when changes would be lost.

### First goals
When `hasWeeklyTargets` is on and no list of goals is stored, the three former targets are stored as goals once.

## Risks / Trade-offs
- [Numbers change after the update, because days become sessions] → two strength sessions on one day now count twice; the texts say "sessions".
- [Changing a goal changes the row of weeks] → the form of the goal says so.
