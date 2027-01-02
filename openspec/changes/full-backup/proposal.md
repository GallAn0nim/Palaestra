# Proposal

## Why
The backup holds only workouts and plans. After losing a phone, the person would have to set the goals, the own defaults and all preferences again. Nothing reminds the person to make a backup, although the data lives only in one browser.

## What Changes
- The backup file holds everything: history, plans, the working session, own and shared parameters, goals, preferences and the state of the reminder, together with a summary for each exercise that protects against damaged files.
- Importing first shows what is in the file and on the device. The person then adds what is missing, as today, or replaces everything.
- After every 10 completed sessions the application offers a backup. This can be switched off.

## Capabilities

### New Capabilities
- `backup-reminder`: when the application offers a backup, and switching the offer off.

### Modified Capabilities
- `history-backup`: everything in the file, a preview, and a choice between adding and replacing.

## Non-goals
- **Merging settings, goals or parameters of two devices:** there is no right answer for two different values; adding leaves them alone.
- **Automatic or scheduled backups and a cloud:** they need a server or permissions that not every browser gives.
- **Encryption of the file:** not asked for; the file holds no account data.
- **Undoing a replacement:** the preview recommends an export first.

## Assumptions
- The package only replaces. Adding stays as well, because replacing could delete workouts that exist only on this device. The user accepted this.
- An unfinished session is not part of the file, and import is not reachable while one waits for a decision.
- Only completed sessions count for the reminder, not partial ones and not workouts added by hand.
- The file name stays `palaestra-<date>.json`.

## Open questions
None blocking.

## Impact
`src/backup/`, small readers and writers in the stores of settings, parameters, goals, plans and the working session, `src/history/workoutStore.ts`, `src/session/SummaryPage.tsx`. Format version 3; older versions of the application ask for an update when they get such a file.
