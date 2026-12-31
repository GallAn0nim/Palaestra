# Proposal

## Why
A finished workout disappears when the summary is closed. Without a history there is nothing to look back on, no calendar and no way to see progress.

## What Changes
- Every workout with at least one finished stage is saved on the device, complete or partial.
- An interrupted session can be resumed after a refresh, a closed tab or an empty battery.
- Repetitions of push-ups, rows and squats are recorded with one tap; hold times are recorded by themselves.
- The history can be exported to a file and imported on another device, without duplicates.

## Capabilities

### New Capabilities
- `workout-history`: what is saved about a workout, when, and how safely.
- `session-recovery`: continuing or closing a session that was interrupted.
- `rep-logging`: recording repetitions quickly after a set.
- `history-backup`: moving the history between devices with a file.

### Modified Capabilities
None. The session itself runs as before.

## Non-goals
- **Automatic sync and accounts:** they need a server.
- **Viewing, adding and deleting past workouts:** come with `statistics`, where the calendar gives them a place.
- **Changing a saved workout later:** delete it and add it again; without edits, importing never has conflicts.
- **Moving settings and the selection with the backup:** each device keeps its own.
- **Reminder to make a backup:** a later idea in the roadmap.
- **Encrypted backup:** the file holds only exercises, dates and numbers.
- **Recording weight or difficulty:** all exercises use body weight.

## Assumptions
- "Last" count means the last one recorded for the same set number of that exercise.
- A session that ended early is partial; a session that reached its end is complete even with skipped stages.
- A deleted workout comes back when an older backup that contains it is imported. This is what restoring a backup means.
- Hold times are recorded for Hollow Hold and Bar Hang only as the measured time of the set.

## Open questions
None blocking.

## Impact
New folders `src/history/` and `src/backup/`; changes in the session screen, the summary, the settings dialog and the start of the application. New dependency `idb`; `fake-indexeddb` for tests.
