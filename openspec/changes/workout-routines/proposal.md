# Proposal

## Why
A workout that the person repeats has to be put together again each time, and one set of durations serves every kind of workout. The weekly targets take the top of the start page although the person does not want to follow them now, and the logo does not lead back to the start page as people expect.

## What Changes
- A new page, Routines ("Plany" in Polish), where the person adds, edits and deletes own workout routines: a name, own durations if wanted, and the exercises.
- The start page offers the routines above the presets and single exercises. Choosing a routine selects its exercises, which can still be changed before the start.
- A session started from a routine with own durations uses them.
- The backup file also holds the routines.
- Weekly targets, the suggestion for today and the weeks in a row are hidden everywhere, until a new switch in the settings shows them.
- The logo leads to the start page.

## Capabilities

### New Capabilities
- `workout-routines`: creating, editing and deleting routines, and training with them.
- `app-navigation`: moving between the pages from the header.

### Modified Capabilities
- `exercise-library`: presets next to routines, and the routine in the session plan.
- `app-settings`: durations of a routine, a switch for the weekly targets, and what restoring the defaults leaves alone.
- `weekly-guidance`: the week and the suggestion are shown only when switched on.
- `training-statistics`: the week and its streaks are shown only when switched on.
- `history-backup`: routines in the file.

## Non-goals
- **Saving the routine in the history:** workouts keep storing exercises only, so deleting a routine never touches the history or the statistics.
- **Own order of exercises, own number of sets or the same exercise twice:** a routine is a choice of exercises; they stay in catalogue order.
- **Sounds and animations per routine:** they belong to the device and the place, not to the workout.
- **Own exercises and own weekly targets:** separate ideas in the roadmap.
- **Assigning routines to days of the week:** not asked for.
- **Ready-made routines:** the presets already cover them.

## Assumptions
- "Your workout and goal" means the weekly targets with the suggestion and the weeks in a row. The recommended frequency next to each group of exercises and the heading of the start page stay.
- The targets are hidden after the update also for people who have used them.
- The settings of a routine are the five durations.
- A name has 1–40 characters and may repeat, because an imported routine can have the same name as an existing one.
- Closing the form without saving drops the changes without a question, as in the form for adding a workout.

## Open questions
None blocking.

## Impact
New `src/routines/`; changes in `src/app/`, `src/training/`, `src/settings/`, `src/backup/`, `src/statistics/`, `src/session/`, and texts in both languages. The format of saved workouts and of kept progress does not change. The backup gets an optional list, so old files work here and new files work in older versions, which ignore the routines. The non-goal "building plans" in `docs/vision.md` is withdrawn.
