# Tasks

## 1. Storing workouts

- [ ] 1.1 Add workout types, the validator, and turning a finished session into a workout
  - deps: —
  - files: src/history/workout.ts, src/history/parseWorkout.ts, src/history/parseWorkout.test.ts, src/history/createWorkout.ts, src/history/createWorkout.test.ts, src/exercises/
  - spec: workout-history / Requirements: Complete and partial workouts, Saved details, Day of the workout
  - accept: scenarios "Ended early", "Skipped stage at the end", "Hold time", "Past midnight", "Change of time zone", "Nothing was done"
- [ ] 1.2 Add the IndexedDB store with reading, saving, adding missing workouts, deleting and change notifications
  - deps: 1.1
  - files: package.json, package-lock.json, src/history/workoutStore.ts, src/history/workoutStore.test.ts, src/history/useWorkouts.ts, src/history/fixtures/version-1.json
  - spec: workout-history / Requirements: Finished workouts are saved, History survives updates; session-recovery / Requirement: No duplicates
  - accept: tests with fake-indexeddb: saving the same id twice gives one record; a failed transaction leaves nothing behind; the version 1 sample can be read

## 2. Saving and recovering sessions

- [ ] 2.1 Add the session snapshot: writing, validated reading, removing, and restoring a paused session
  - deps: 1.1
  - files: src/history/sessionSnapshot.ts, src/history/sessionSnapshot.test.ts, src/session/sessionReducer.ts, src/session/sessionReducer.test.ts, src/session/types.ts
  - spec: session-recovery / Requirements: Progress is kept during a session, Resuming, Unreadable progress
  - accept: scenarios "Resume after an hour", "Settings changed in between", "Damaged data"
- [ ] 2.2 Save the workout at the end, show the result or failure on the summary, and offer an unfinished session on start
  - deps: 1.2, 2.1
  - files: src/history/UnfinishedSession.tsx, src/history/UnfinishedSession.module.css, src/history/UnfinishedSession.test.tsx, src/session/useSession.ts, src/session/SessionPage.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.test.tsx, src/app/App.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/recovery.spec.ts
  - spec: workout-history / Requirements: Finished workouts are saved, Failed save; session-recovery / Requirements: Choice after an interruption, No duplicates
  - accept: scenarios "Still there the next day", "No space left", "Save what was done", "Discard", "Decide later", "Two tabs"; "Save to file" is connected in 4.2

## 3. Repetitions

- [ ] 3.1 Add the suggestion of buttons and the rep picker
  - deps: 1.1
  - files: src/history/suggestReps.ts, src/history/suggestReps.test.ts, src/history/RepPicker.tsx, src/history/RepPicker.module.css, src/history/RepPicker.test.tsx, src/history/settings.ts
  - spec: rep-logging / Requirements: First buttons, Buttons near the last count, Other counts, Easy to hit
  - accept: all scenarios of these requirements
- [ ] 3.2 Ask during the rest and on the summary, and keep the answer in the snapshot and the history
  - deps: 2.2, 3.1
  - files: src/session/sessionReducer.ts, src/session/sessionReducer.test.ts, src/session/SessionPage.tsx, src/session/SessionPage.module.css, src/session/SessionPage.test.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.test.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/reps.spec.ts
  - spec: rep-logging / Requirements: Question after a set, Correcting an answer, Easy to hit
  - accept: scenarios "Answer during the rest", "No answer", "Hold", "Last set", "Wrong button", "Phone"; checked in the browser at both widths

## 4. Backup

- [ ] 4.1 Add the backup format: creating a file, validating and importing it
  - deps: 1.2
  - files: src/backup/backupFile.ts, src/backup/backupFile.test.ts, src/backup/fixtures/, src/backup/settings.ts
  - spec: history-backup / Requirements: Import adds missing workouts, Wrong files are refused, Older backups stay usable
  - accept: all scenarios of these requirements
- [ ] 4.2 Add "Your data" to the settings: where the history lives, protection, export, share and import; connect "Save to file" on the summary
  - deps: 3.2, 4.1
  - files: src/backup/BackupSection.tsx, src/backup/BackupSection.module.css, src/backup/BackupSection.test.tsx, src/backup/saveFile.ts, src/history/protectStorage.ts, src/settings/SettingsDialog.tsx, src/session/SummaryPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/backup.spec.ts
  - spec: history-backup / Requirements: Export, Import does not touch settings; workout-history / Requirement: Protection from automatic removal
  - accept: all scenarios of these requirements; the end-to-end test moves a history to an empty browser and compares both

## Workflow follow-up

- On a real iPhone and a real computer: share a backup from one, import it on the other.
