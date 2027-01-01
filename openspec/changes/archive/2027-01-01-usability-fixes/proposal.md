# Proposal

## Why
A walk through the published application showed three small obstacles: the buttons that close or save a dialog are out of sight until the person scrolls, the weekly progress is below the calendar on a phone, and a length such as "22:44" can be read as a time of day.

## What Changes
- The title, the close button and the action buttons of every dialog stay in view; only the content between them scrolls.
- On a phone the statistics start with this week. The button that returns to the current month appears only when another month is shown.
- Finished lengths of time are written with units, such as "22 min 44 s".

## Capabilities

### New Capabilities
- `dialogs`: how every dialog behaves on small and large screens.

### Modified Capabilities
- `training-calendar`: when the way back to the current month is offered.
- `training-statistics`: the order on a phone and how lengths of time are written.
- `guided-session`: how the summary writes the session time.

## Non-goals
- **New order on wide screens:** both columns are visible at once there.
- **Running clocks, countdowns and the list of remaining stages:** 01:30 is clear next to a running timer.
- **New content in the statistics or the summary:** that belongs to `training-guidance`.

## Assumptions
- From one hour up, seconds no longer matter to the person, as in the totals of the month today.

## Open questions
None blocking.

## Impact
`src/shared/Dialog`, `src/statistics/`, `src/session/SummaryPage.tsx`. No new dependency and no change of saved data.
