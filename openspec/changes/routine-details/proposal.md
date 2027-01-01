# Proposal

## Why
The list of routines shows only a name, a number of exercises and a time, so the person cannot see what training a routine gives without opening its form. The exercises always run in the order of the catalogue, although people want to decide what comes first.

## What Changes
- The name of a routine on the Routines page opens its details on an own page: the exercises in order with their lengths, the numbers of exercises and stages, the estimated time and the lengths of the breaks.
- On that page the person changes the order of the exercises, by dragging or with buttons. Every move is saved at once.
- The form of the routine can be opened from the details.
- The session plan and the session follow the order of the chosen routine.
- Exercises added to a routine, or added for one session, go after those that are already in it.
- The backup keeps the order.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `workout-routines`: details of a routine, an own order of its exercises, and where added exercises go.
- `exercise-library`: the order of the exercises in the session plan.
- `guided-session`: the order of the exercises in the session.
- `history-backup`: the order of an imported routine.

## Non-goals
- **Starting from the details:** the person chose to start only from the start page.
- **Every set and rest as an own line:** too long for a phone; one row per exercise is enough.
- **Own order without a routine:** single exercises and presets keep the order of the catalogue.
- **Changing the order on the start page or in the form:** one place is enough.
- **Mixing sets of several exercises (circuits), own number of sets, the same exercise twice:** a different kind of routine, not asked for.
- **Own order in the summary and the statistics:** they keep the order of the catalogue, so workouts are easy to compare.
- **Changing the order of the routines in the list:** not asked for.

## Assumptions
- A new routine starts in the order of the catalogue, whatever order its exercises were ticked in.
- Deleting stays on the list of routines and is not repeated in the details.
- Moving an exercise needs no confirmation and no undo, because it can be moved back.

## Open questions
None blocking.

## Impact
Changes in `src/routines/`, `src/training/`, `src/shared/`, `src/app/` and texts in both languages. The stored format of routines, the backup format and saved workouts do not change. Existing routines keep their current order. An older version of the application reads the new data and only ignores the order. No new dependency.
