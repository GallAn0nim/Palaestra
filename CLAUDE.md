# Palaestra

A front-end-only web application on GitHub Pages that guides home workouts, remembers them and shows statistics.

## Stack
React, Vite, TypeScript, CSS Modules, IndexedDB (`idb`), Vitest, Playwright. No back end and no external requests.

## Commands
- Install: `npm ci`, and once `npx playwright install chromium webkit` for the end-to-end tests
- Run: `npm run dev`
- Build: `npm run build`
- Test: `npm run test` (unit and component), `npm run e2e` (end-to-end)
- Everything before a PR: `npm run check` (format, lint, types, unit tests, build) and `npm run e2e`

## Conventions
- Code rules: `.claude/rules/` (`general.md`, `frontend.md`). Read them for the code you are about to change.
- There is no back end, so business rules and calculations live in plain TypeScript functions in their feature's folder, one place each. Rules about an API, server cache and TanStack Query do not apply.
- Every user-facing text exists in Polish and English.
- Time is measured with the wall clock and passed into pure functions; never count ticks.
- Exercise ids are permanent, because saved workouts refer to them.
- `docs/reference/` holds the original draft and the accepted illustration sample. They show behaviour, texts and style; their code is not a pattern to follow.

## Specs and docs
- Requirements and tasks: `openspec/` (active changes in `openspec/changes/`).
- Vision, architecture, roadmap: `docs/`.
- Implement only what an approved OpenSpec change describes; do not change requirements to fit the code.
- Development goes through the `my-development` skill, one ticket at a time.
- `tasks.md`, specs, the roadmap and the architecture docs are updated after the code is merged into `develop`, not during implementation.

## Git
`develop` is the integration branch; work in feature branches and open PRs into `develop`. `master` is the release branch, and every change of it is published.
