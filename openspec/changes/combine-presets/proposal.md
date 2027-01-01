# Proposal

## Why
A preset on the start page replaces the whole selection, so a session with strength and cardio has to be put together from single exercises. The person expects to click both groups. They also expect a second click on a chosen routine to switch it off, but it does nothing.

## What Changes
- The presets become on/off buttons: a click adds the exercises of a group, another click removes them, and the rest of the selection stays.
- Every group whose exercises are all selected is marked, so several can be marked at once.
- A second click on a chosen routine ends the choice and leaves nothing selected. When its exercises were changed for this session, the click first brings them back, as now.
- Choosing a preset while a routine is chosen still ends that choice and starts a new selection.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `exercise-library`: presets add and remove their exercises instead of replacing the selection.
- `weekly-guidance`: the suggestion no longer works like a preset; it still selects exactly the suggested group.
- `workout-routines`: a chosen routine can be switched off, and what is selected after a preset ends the choice.

## Non-goals
- **Changes of the first visit:** the strength exercises stay selected.
- **Combining routines:** choosing a routine still replaces the selection.
- **Adding a preset to a chosen routine:** single exercises can be added to it as before.

## Open questions
None blocking.

## Impact
`src/training/` and its tests. No new dependency, text or change of saved data.
