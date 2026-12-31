# Tasks

## 1. Offline and updates

- [ ] 1.1 Add the manifest, icons and the generated service worker
  - deps: —
  - files: package.json, package-lock.json, vite.config.ts, index.html, public/icons/, src/offline/registerOffline.ts, src/main.tsx, README.md, e2e/offline.spec.ts
  - spec: offline-install / Requirements: Installing, Working offline, Offline support is optional
  - accept: scenarios "Training without a connection", "Refused"; the manifest and icons are correct under `/Palaestra/`; README describes the emergency removal
- [ ] 1.2 Add the offer of a new version, held back during a session and its summary
  - deps: 1.1
  - files: src/offline/UpdateNotice.tsx, src/offline/UpdateNotice.module.css, src/offline/UpdateNotice.test.tsx, src/offline/registerOffline.ts, src/app/App.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/update.spec.ts
  - spec: offline-install / Requirement: Updates
  - accept: scenarios "New version during a session", "Agree to update", the second one with two builds

## 2. Installing

- [ ] 2.1 Add installing and instructions to the settings
  - deps: 1.2
  - files: src/offline/InstallSection.tsx, src/offline/InstallSection.module.css, src/offline/InstallSection.test.tsx, src/offline/useInstall.ts, src/settings/SettingsDialog.tsx, src/i18n/pl.ts, src/i18n/en.ts
  - spec: offline-install / Requirement: Help with installing
  - accept: scenarios "Browser with an install prompt", "iPhone", "History already in Safari"; nothing is shown in an installed application

## Workflow follow-up

- On a real iPhone and a real Android phone: install, open without a connection, finish a session, check that the screen stays on and the workout is in the calendar.
