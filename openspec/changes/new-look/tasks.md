# Tasks

Each task is verified by its tests, by `npm run check` and `npm run e2e`, and by looking at the changed screens at 375 and 1440 px in both themes and languages.

## 1. Foundation

- [ ] 1.1 Add both token sets, the stored theme, the switch and the start without a flash
  - deps: —
  - files: src/shared/tokens.css, src/shared/global.css, src/appearance/theme.ts, src/appearance/theme.test.ts, src/appearance/useTheme.ts, src/appearance/ThemeChoice.tsx, src/appearance/ThemeChoice.test.tsx, src/settings/SettingsPage.tsx, index.html, vite.config.ts, src/backup/backupFile.ts, src/backup/parseBackup.ts, src/backup/parseBackup.test.ts, src/backup/replaceData.ts, src/i18n/pl.ts, src/i18n/en.ts, e2e/appearance.spec.ts
  - spec: app-appearance / Requirements: Two themes, Switching the theme
  - accept: scenarios "First visit", "Return the next day", "Unknown value", "Restored from a backup"
- [ ] 1.2 Add the fonts with their licences, the logo and the icons
  - deps: 1.1
  - files: src/shared/fonts/, src/shared/fonts.css, src/shared/tokens.css, src/shared/Icon.tsx, public/icons/, vite.config.ts, e2e/offline.spec.ts, e2e/network.spec.ts
  - spec: app-appearance / Requirement: Own fonts
  - accept: scenarios "Offline", "Polish letters"; no external request
- [ ] 1.3 Restyle the shared controls, dialogs and the header with the theme button
  - deps: 1.2
  - files: src/shared/, src/app/Header.tsx, src/app/Header.module.css, src/app/App.module.css, src/app/App.test.tsx, e2e/dialogs.spec.ts
  - spec: app-appearance / Requirements: Switching the theme, Readable in both themes
  - accept: scenarios "Phone" of switching, "Keyboard"

## 2. Screens

- [ ] 2.1 Restyle the start page, the parameters and the session panel
  - deps: 1.3
  - files: src/training/, src/parameters/, src/goals/GoalProgress.module.css
  - spec: app-appearance / Requirements: Readable in both themes, Same information on every screen size
  - accept: scenarios "Text on a selected card", "Computer"; mockups T01–T12
- [ ] 2.2 Restyle the plans, the exercises and the settings
  - deps: 1.3
  - files: src/plans/, src/defaults/, src/settings/, src/goals/GoalsSection.module.css, src/backup/, src/offline/
  - spec: app-appearance / Requirement: Same information on every screen size
  - accept: scenario "Phone"; mockups P01–P09, E01–E06, U01–U12 without pictures
- [ ] 2.3 Restyle the session, the summary and the unfinished session, and recolour the figure
  - deps: 1.3
  - files: src/session/, src/history/, src/figures/, e2e/illustrations.spec.ts
  - spec: app-appearance / Requirement: Two themes
  - accept: mockups W01–W14 with the animated figure; controls of a break keep equal weight; highlighted muscles are visible in both themes
- [ ] 2.4 Restyle the statistics
  - deps: 1.3
  - files: src/statistics/
  - spec: app-appearance / Requirement: Readable in both themes
  - accept: marks of the groups differ in shape in both themes; mockups H01–H03, H05 and H06 as the style, without new functions

## 3. Finish

- [ ] 3.1 Check every page and dialog in both themes
  - deps: 2.1, 2.2, 2.3, 2.4
  - files: e2e/appearance.spec.ts
  - spec: app-appearance / all requirements
  - accept: scenario "Whole flow in the light theme"; contrast, sideways scrolling and the size of controls are checked on every page
