# Design

## Context
The repository is empty. Behaviour and Polish texts come from the draft page, kept as `docs/reference/winter-base-draft.html`. Its code is a reference for behaviour only and is not ported. The project-wide stack, folders and data model are in `docs/architecture.md`.

### Exercise catalogue
| Id | Name | Group | Mode | Length |
|---|---|---|---|---|
| `push` | Pompki / Push-ups | strength | open set | 3 sets |
| `row` | Wiosłowanie na framudze / Door Frame Rows | strength | open set | 3 sets |
| `squat` | Przysiady / Squats | strength | open set | 3 sets |
| `hollow` | Hollow Hold | strength | open set | 3 sets |
| `hang` | Zwis na drążku / Bar Hang | strength | open set | 3 sets |
| `cat` | Cat-Cow | mobility | guided reps | 8 × 6 s |
| `thread` | Thread the Needle | mobility | guided reps, two sides | 6 × 5 s per side |
| `dog` | Downward Dog | mobility | timed | 50 s |
| `couch` | Couch Stretch | mobility | timed, two sides | 50 s per side |
| `deep` | Deep Squat Hold | mobility | timed | 50 s |
| `horse` | Horse Stance | mobility | timed | 45 s |
| `ninety` | 90/90 Pigeon Sit | mobility | timed, two sides | 35 s per side |
| `run` | Spokojny bieg / marszobieg / Easy Run or Run-Walk | cardio | timed | setting, 25 min |
| `walk` | Spacer / bieżnia / Walk or Treadmill | cardio | timed | setting, 5 min |

Doses, cues and frequencies are the draft's Polish texts (`exercises`, `groupDefs`) and their English translation. Ids are permanent, because the history will refer to them.

## Goals / Non-Goals

**Goals:**
- A session engine that is a pure function of state, event and time, so history and recovery can be added around it.
- Clear places for later changes: an illustration in the card, details and session; the rest screen; the summary.

**Non-Goals:**
- Extension points, plugins or options for features that are not specified.

## Decisions

### Session as a reducer over real time
`sessionReducer(state, event)` handles `start`, `tick`, `complete`, `skip`, `pause`, `resume`, `end`. Every event carries `now` from `Date.now()`. The state keeps when the current stage started and how much of it had elapsed before the last pause; the remaining time is always calculated. A React hook owns the interval (about 4 per second), sounds and the screen lock.
- *Counting ticks:* rejected, a locked phone or throttled tab would stretch every timer.
- *`performance.now()` as in the draft:* rejected, some systems stop it while the device sleeps.
- *XState:* rejected, a dependency for one machine with few states.

### Late countdowns
On each event the reducer compares the stage's planned end with `now`. Up to 5 s late: move on normally. More than 5 s late: mark the stage done with its planned length, enter the next stage paused. `LATE_COUNTDOWN_SECONDS = 5` is a named constant. A system clock moved backwards never gives a negative elapsed time.
- *Play through all stages missed in the meantime:* rejected, it would record exercises nobody did.
- *Freeze the timer while hidden:* rejected, a run with the phone in a pocket would never end.

### Screen Wake Lock API
Requested when a session starts or resumes and on `visibilitychange` to visible; released on pause, summary and unmount. Failure is handled, not thrown.
- *Hidden looping video:* rejected, drains the battery and stops the person's music. No web page can prevent locking with the power button; this is not promised anywhere.

### Active session outside the address
`App` shows the session whenever one is active. Hash routes cover only pages.
- *A `#/session` route:* rejected, Back would leave a running workout.

### Own typed dictionaries
`pl.ts` defines the shape and `en.ts` must satisfy it, so a missing text fails the build. Plurals use `Intl.PluralRules`.
- *i18next:* rejected, two languages do not need it.

### Sounds from Web Audio
Short generated tones as in the draft; the audio context is unlocked by the tap that starts the session.
- *Audio files:* rejected, more to load and less exact timing.

### Settings
One module holds defaults and limits. Reading validates each value separately. All keys go through one storage helper with the prefix `palaestra:`; it reports when storage is unavailable.

### Publishing
Two workflows: `ci.yml` for pull requests, `deploy.yml` for `master`, both calling the same `npm run check` and end-to-end tests. Vite's `base` is `/Palaestra/`. The deployment uses GitHub's official Pages actions with the minimum permissions.
- *Publishing from `develop`:* rejected, `master` is the release branch.

### Look
The draft's colours, radii and spacing become tokens in `src/shared/tokens.css`. The layout follows the draft: two columns on desktop; on a phone, a fixed bottom bar with the number of exercises and "Start". The name and mark become Palaestra; "Winter Base 2027" disappears.

## Risks / Trade-offs
- [iPhone keeps the screen on in an installed app only from iOS 18.4] → the message about an unsupported browser covers older versions.
- [Browsers slow down timers of hidden tabs, sometimes to once a minute] → timing stays correct; a countdown missed by more than 5 s pauses the session instead of running on.
- [A sound cannot play while the phone is locked] → accepted; the screen stays on during a session by default.
- [GitHub Pages addresses are case-sensitive] → `base` must match the repository name exactly.

## Migration Plan
First release: make the repository public (it starts private), set the Pages source to "GitHub Actions", merge to `master`, check the public address. Rollback: revert on `master`; the previous version is published again.
