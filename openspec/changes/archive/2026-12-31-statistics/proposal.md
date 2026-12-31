# Proposal

## Why
The saved history is useful only when it answers simple questions: when did I train, what did I do, am I regular, am I getting stronger.

## What Changes
- New Statistics page in the main navigation.
- Month calendar that shows which kinds of training were done on each day, with the details of a chosen day.
- This week against the weekly targets, current and longest streak of weeks on target.
- Totals of the month, totals per exercise and progress over time.
- Adding a workout by hand and deleting one, with undo.

## Capabilities

### New Capabilities
- `training-calendar`: the month view and the details of a day.
- `training-statistics`: targets, streaks, totals and progress calculated from the history.
- `history-corrections`: adding and deleting workouts.

### Modified Capabilities
None.

## Non-goals
- **Changing the weekly targets:** the draft's recommendations are fixed in the MVP.
- **Editing a saved workout:** delete it and add it again.
- **Year view and heat map:** the month answers the question.
- **Calories, body weight, records with badges:** outside the purpose.
- **Exporting statistics or pictures:** the backup file holds the data.

## Assumptions
- Weekly targets: strength on 2 days, mobility on 3 days, cardio on 1 day. The week runs from Monday to Sunday.
- A day counts for a group when at least one stage of that group was done.
- Walks are shown as cardio in the calendar but do not count towards the cardio target, because the draft lists them as an addition ("1× w tygodniu + spacery").
- Training time includes rests and leaves out pauses, as on the summary.
- Workouts added by hand count the same as others.

## Open questions
None blocking.

## Impact
New folder `src/statistics/`, a new entry in the navigation, a new hash route. No new dependency.
