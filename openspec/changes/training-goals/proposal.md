# Proposal

## Why
The weekly targets are fixed at 2 days of strength, 3 of mobility and 1 of cardio. The person wants to follow goals of their own, such as push-ups once a day or six cardio sessions a month.

## What Changes
- **BREAKING:** the fixed weekly targets are replaced by own goals: a group or an exercise, a number of sessions, and a day, week or month.
- Goals count completed sessions, not days, and a walk counts as cardio.
- The start page, the settings, the summary and the statistics show the progress of every goal.
- The suggestion for today and the weeks in a row stay, and follow the own weekly goals.

## Capabilities

### New Capabilities
- `training-goals`: defining goals, counting sessions towards them and showing their progress.

### Modified Capabilities
- `weekly-guidance`: the suggestion follows the own weekly goals of groups; progress moves to `training-goals`.
- `training-statistics`: goals in place of the fixed targets; weeks in a row follow the own weekly goals.

## Non-goals
- **Goals in repetitions, minutes or kilometres:** the package defines goals in sessions.
- **Reminders and notifications:** they need a server.
- **A history of changed goals:** earlier weeks are judged by the present goals, which needs no further data.
- **A goal for a plan:** not in the package.

## Assumptions
- The user's answer "stay" was read as: the suggestion and the weeks in a row stay.
- A session belongs to the day on which it started, as in the calendar. The package counts the day on which it ended; the user accepted this difference.
- Workouts added by hand count as completed sessions.
- People who had the weekly targets switched on get goals of 2 strength, 3 mobility and 1 cardio a week. Others start without goals. The switch stays off by default, although the prototype shows goals from the start.
- A goal has 1–99 sessions.

## Open questions
None blocking.

## Impact
`src/week/` becomes `src/goals/`; changes in `src/training/`, `src/session/`, `src/statistics/`, `src/settings/`. Saved workouts do not change.
