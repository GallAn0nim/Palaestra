# Proposal

## Why
The application knows the weekly targets and the whole history, but uses them only on the statistics page. The person has to work out alone what to train today, sees no reaction to progress after a workout, and has little control over a rest that turns out too short.

## What Changes
- The start page shows this week's progress and suggests the group that is missing most.
- The start bar on a phone shows the estimated time instead of the number of stages.
- During a break, 30 seconds can be added, and skipping is no longer the strongest button.
- The default preparation time grows from 3 to 10 seconds.
- The summary compares the workout with the last one, names records and shows the progress of the week.
- Without a streak, the statistics say what is missing to start one.

## Capabilities

### New Capabilities
- `weekly-guidance`: the progress of the week and a suggestion on the start page, and the progress of the week on the summary.

### Modified Capabilities
- `exercise-library`: what the start bar on a phone shows.
- `guided-session`: more time in a break, and results on the summary.
- `session-recovery`: time added to a break survives an interruption.
- `app-settings`: the default preparation time.
- `training-statistics`: what is shown without a streak.

## Non-goals
- **Choosing exercises automatically:** the suggestion never changes the selection by itself.
- **Own weekly targets:** a separate idea in the roadmap; the targets stay 2, 3 and 1.
- **Advice on recovery, such as no strength two days in a row:** this would be training advice without a confirmed basis.
- **Reminders and notifications:** they need a server.
- **More time for the preparation or for exercises:** the preparation has its own setting and can be paused.
- **Comparing cardio and stretching:** their length is set in advance, so it says nothing about progress.

## Assumptions
- 10 seconds are enough to put the phone down and take the starting position.
- One step of 30 seconds is enough; it can be used several times.
- On the first visit the progress of the week would be only zeros, so it appears after the first saved workout.

## Open questions
None blocking.

## Impact
`src/training/`, `src/session/`, `src/statistics/`, `src/settings/settings.ts`, texts in both languages. People who never changed the preparation time get the new default. No change in the format of saved workouts, backups or kept progress. Depends on `usability-fixes`, which changes the same files and adds the format of lengths used here.
