# Tasks

## 1. Foundation

- [x] 1.1 Create the application with Vite, React and TypeScript, with Prettier, oxlint and compiler options exactly as in `.claude/rules/frontend.md` section 15, Vitest, Testing Library and Playwright (Chromium and WebKit, 375 px and desktop), and the scripts `dev`, `build`, `format:check`, `lint`, `typecheck`, `test`, `e2e`, `check`
  - deps: —
  - files: package.json, package-lock.json, index.html, vite.config.ts, tsconfig.json, .prettierrc.json, .prettierignore, .oxlintrc.json, .editorconfig, playwright.config.ts, src/main.tsx, src/app/App.tsx, src/app/App.test.tsx, e2e/smoke.spec.ts, README.md, CLAUDE.md
  - spec: site-publishing / Requirement: Failed checks block publishing
  - accept: `npm run check` (format, lint, types, unit tests, build) and `npm run e2e` pass; README and CLAUDE.md commands run as written
- [ ] 1.2 Add design tokens from the draft and shared building blocks: button, icon button, icons, switch, number field, dialog with focus handling, storage helper
  - deps: 1.1
  - files: src/shared/, src/main.tsx
  - spec: app-settings / Requirement: Settings are remembered
  - accept: component tests cover keyboard use, Escape and returning focus of the dialog; storage helper tests cover unavailable storage and unreadable values
- [ ] 1.3 Add both languages: dictionaries, detection, switching, plurals, date and number formats, `lang` of the page
  - deps: 1.2
  - files: src/i18n/, src/main.tsx
  - spec: app-language / all requirements
  - accept: scenarios "Polish browser", "Unsupported language", "Switch and return", "Polish plurals"; removing a key from `en.ts` fails the type check

## 2. Exercises and start page

- [ ] 2.1 Add the exercise catalogue with ids, groups, modes, lengths and texts in both languages
  - deps: 1.3
  - files: src/exercises/
  - spec: exercise-library / Requirement: Exercise catalogue
  - accept: tests confirm 5, 7 and 2 exercises, unique ids, three cues in each language, and the values of the table in design.md
- [ ] 2.2 Add settings: defaults, limits, validation, storage, and the settings dialog with language and "Restore defaults"
  - deps: 1.3
  - files: src/settings/, src/i18n/pl.ts, src/i18n/en.ts
  - spec: app-settings / Requirements: Adjustable durations, Sound and animation switches, Settings are remembered, Restore defaults; app-language / Requirement: Switching the language
  - accept: all scenarios of these requirements
- [ ] 2.3 Build the list of stages and the time estimate as pure functions
  - deps: 2.1, 2.2
  - files: src/session/buildStages.ts, src/session/buildStages.test.ts, src/session/types.ts
  - spec: guided-session / Requirements: Order of stages, Breaks between stages; exercise-library / Requirement: Session plan
  - accept: scenarios "Mixed session", "No preparation", "Strength plan"; no break after the last stage; breaks of 0 s are left out
- [ ] 2.4 Build the start page: shell and header, cards, presets, session plan, exercise details, remembered selection, phone bottom bar
  - deps: 2.3
  - files: src/app/, src/training/, src/i18n/pl.ts, src/i18n/en.ts, e2e/selection.spec.ts
  - spec: exercise-library / all requirements
  - accept: all scenarios of exercise-library; no horizontal scrolling at 375 px; checked in the browser at both widths

## 3. Guided session

- [ ] 3.1 Implement the session reducer: stages, timing, skip, pause, early end, late countdowns, totals
  - deps: 2.3
  - files: src/session/sessionReducer.ts, src/session/sessionReducer.test.ts, src/session/types.ts, src/session/settings.ts
  - spec: guided-session / Requirements: Stage timing, Skipping a stage, Pause, Correct time after the phone was locked, Ending early
  - accept: every scenario of these requirements as a unit test with given times; a clock moved backwards does not break the time
- [ ] 3.2 Add sound signals and keeping the screen on, both safe when the browser refuses
  - deps: 1.2
  - files: src/session/sounds.ts, src/session/sounds.test.ts, src/session/useWakeLock.ts, src/session/useWakeLock.test.ts
  - spec: guided-session / Requirements: Sound signals, Screen stays on
  - accept: scenarios "Sound is not available", "Return from another application", "Browser without support"; the lock is released on pause and at the end
- [ ] 3.3 Build the session screen and the summary, and connect them to the start page
  - deps: 2.4, 3.1, 3.2
  - files: src/session/SessionPage.tsx, src/session/SessionPage.module.css, src/session/SessionPage.test.tsx, src/session/SummaryPage.tsx, src/session/SummaryPage.module.css, src/session/SummaryPage.test.tsx, src/session/useSession.ts, src/app/App.tsx, src/i18n/pl.ts, src/i18n/en.ts, e2e/session.spec.ts
  - spec: guided-session / Requirements: Progress and what comes next, Session is not lost by navigation, Summary, Ending early; app-settings / Requirement: No settings change during a session
  - accept: all scenarios of guided-session; the end-to-end test runs a whole short session with a controlled clock, in both languages

## 4. Publishing

- [ ] 4.1 Add checks for pull requests and publishing to GitHub Pages from `master`
  - deps: 1.1
  - files: .github/workflows/ci.yml, .github/workflows/deploy.yml, vite.config.ts, README.md
  - spec: site-publishing / all requirements
  - accept: the build served under `/Palaestra/` passes "Open and refresh"; the publishing job depends on all checks and runs only for `master`; README names the one-time Pages setting
- [ ] 4.2 Verify that the running application makes no external request
  - deps: 3.3, 4.1
  - files: e2e/network.spec.ts
  - spec: site-publishing / Requirement: No external requests
  - accept: scenario "Watching the network"

## Workflow follow-up

- Before the first release: make the repository public with `my-github make-public`, because GitHub Pages needs it on the free plan, and switch the Pages source to "GitHub Actions".
- After the first release: check the public address.
- On a real phone: check that the screen stays on for a whole rest and a timed hold.
