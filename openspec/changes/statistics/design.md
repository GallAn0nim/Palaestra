# Design

## Context
`workout-history` provides `useWorkouts`, `saveWorkout`, `deleteWorkout` and the rep picker. Statistics only read the history and calculate; nothing calculated is stored.

## Goals / Non-Goals

**Goals:**
- Every rule about days, weeks and streaks in one pure function each, with the current day as a parameter.

**Non-Goals:**
- Stored totals or background calculation. A few thousand workouts are quick to go through.

## Decisions

### Calculate from the whole history when the page opens
`useWorkouts` returns all workouts; pure functions build the month, week progress, streaks, totals and series.
- *Stored summaries:* rejected, they can disagree with the history after an import or deletion.
- *Reading only one month from the database:* rejected, streaks and progress need everything.

### Days as text, calculations in UTC
A workout's `date` (`YYYY-MM-DD`) is compared as text. Adding days and finding Monday uses UTC, so the change to summer time cannot skip or repeat a day. "Today" is the device's local day.
- *A date library:* rejected, only "add days", "Monday of the week" and "days of a month" are needed.

### Weekly targets as constants
`WEEKLY_TARGET_DAYS = { strength: 2, mobility: 3, cardio: 1 }`. The catalogue says which exercises count towards a target (`countsTowardTarget`, false for `walk`).

### Own calendar grid
A table with one tab stop and arrow keys, following the ARIA grid pattern. Marks: strength a square, mobility a circle, cardio a triangle, each with its own colour token of sufficient contrast.
- *A calendar component from a library:* rejected, most of it is choosing dates, which this is not.

### Own small line chart
One series, few points: SVG with a line, points, first and last date, highest and lowest value. The same values are in a table available to everyone under "Show values". One chart for a chosen exercise at a time.
- *A chart library:* rejected, large for one line.

### State in the address
`#/statistics?month=2027-01&day=2027-01-12`, validated on reading. Choosing a day replaces the address entry; changing the month adds one, so Back moves between months.

### Delete at once, undo by saving again
The workout is deleted from the store at once and kept in memory while the undo message is visible. Undo saves the same record with the same id.
- *Asking for confirmation:* rejected, undo is quicker and safer.
- *Delaying the deletion:* rejected, closing the page would bring the workout back without warning.

### Workout added by hand
`source: 'manual'`, `status: 'complete'`, no `startedAt`, `activeSeconds` from the entered minutes, one `done` stage for each set or side. A stage gets `seconds` only when the single chosen exercise is a run or a walk; otherwise the split is unknown and is not invented.

## Risks / Trade-offs
- [Best set of holds uses the measured time of the set, including getting into position] → accepted, it is the same every time.
- [In a workout by hand with a run and other exercises, the time of the run is unknown] → it counts in the total time, not in the totals of the run; the form says that a run with its own time is best added alone.
- [Undo disappears when the page is closed] → an accepted limit; a backup also restores the workout.
