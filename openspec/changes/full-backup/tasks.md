# Tasks

Each task is verified by its tests and by `npm run check`; tasks that change a screen also by `npm run e2e`. Every text exists in Polish and English.

## 1. File

- [ ] 1.1 Write and read format version 3 with the summary of exercises, and keep reading versions 1 and 2
  - deps: —
  - files: src/backup/backupFile.ts, src/backup/backupFile.test.ts, src/backup/parseBackup.ts, src/backup/parseBackup.test.ts, src/backup/summarizeHistory.ts, src/backup/summarizeHistory.test.ts, src/backup/fixtures/, src/backup/settings.ts
  - spec: history-backup / Requirements: Export of all data, Description inside the file, Damaged and foreign files are refused, Backups of earlier versions
  - accept: all scenarios of the last three requirements; a full export read again gives the same data
- [ ] 1.2 Replace all data, or nothing when a part fails
  - deps: 1.1
  - files: src/backup/replaceData.ts, src/backup/replaceData.test.ts, src/history/workoutStore.ts, src/history/workoutStore.test.ts, src/plans/planStore.ts, src/goals/goalStore.ts, src/parameters/defaultsStore.ts, src/settings/useSettings.ts, src/training/useWorkingSession.ts, src/i18n/LanguageProvider.tsx
  - spec: history-backup / Requirement: Replacing everything
  - accept: scenarios "Restore", "No space" with a refusal in each step

## 2. Screens

- [ ] 2.1 Show the preview with adding, replacing and cancelling
  - deps: 1.2
  - files: src/backup/BackupSection.tsx, src/backup/BackupSection.module.css, src/backup/BackupSection.test.tsx, src/backup/ImportButton.tsx, src/backup/ImportPreview.tsx, src/backup/ImportPreview.module.css, src/backup/ImportPreview.test.tsx, src/statistics/EmptyHistory.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/backup.spec.ts
  - spec: history-backup / Requirements: Export of all data, Preview of an import, Adding missing workouts and plans, Replacing everything
  - accept: all scenarios of these requirements; checked at 375 and 1440 px in both languages
- [ ] 2.2 Offer a backup after every ten sessions, with its switch
  - deps: 2.1
  - files: src/backup/backupReminder.ts, src/backup/backupReminder.test.ts, src/backup/BackupOffer.tsx, src/backup/BackupOffer.module.css, src/backup/BackupOffer.test.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.test.tsx, src/settings/SettingsPage.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/backup.spec.ts
  - spec: backup-reminder / all requirements
  - accept: all scenarios of these requirements
