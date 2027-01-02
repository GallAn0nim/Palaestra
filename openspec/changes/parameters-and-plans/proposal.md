# Proposal

## Why
Today the number of sets, the repetitions and most times are fixed, so the person cannot write down "3 × 10 with 10 kg" or "2.5 km at 3°". Routines keep only which exercises are done and five durations, and the history records neither a distance nor what was planned. The person wants to put together, save and repeat workouts of their own, and to see afterwards what was planned and what was done.

## What Changes
- Every exercise in a session or plan has own parameters: number of sets, one target (to failure, repetitions, time or distance), optional modifiers (weight, incline, bands, own note) and, if wanted, an own rest.
- Rests are set for the whole session or plan: between sets and between exercises.
- The start page keeps a working session with parameters and an order that can be changed for today without touching the plan. It gets a search, a filter for the selected exercises and a session panel on the phone.
- **BREAKING:** routines become plans. They keep parameters, can be duplicated, started, adjusted for today, and created from the current selection, the last session or a finished workout. Existing routines are converted.
- A new page, Exercises, holds the person's own default parameters. Shared parameters for all exercises are in the settings.
- The settings move from a dialog to an own page.
- The session follows the parameters, records a distance, and gets a focus mode. The history keeps what was planned and which plan was used.

## Capabilities

### New Capabilities
- `exercise-parameters`: sets, targets, modifiers, rests and their correct input.
- `exercise-defaults`: where the parameters of a newly added exercise come from, the Exercises page and the shared parameters.
- `training-plans`: the library of plans, its editor, duplicating, deleting, and training with a plan.
- `exercise-results`: recording time and distance, and results of every kind in the statistics.

### Modified Capabilities
- `app-navigation`: five pages in the header.
- `app-settings`: a page in place of a dialog; rests and preparation become shared parameters.
- `exercise-library`: search, filter, own order, parameters on the cards, the session panel.
- `guided-session`: stages, breaks and timing follow the parameters; focus mode; comparison of the same kind of result.
- `rep-logging`: which sets are asked about, and buttons near the target.
- `workout-history`: the planned parameters, the plan and the distance in a saved workout.
- `session-recovery`: discarding asks for confirmation.
- `history-corrections`: adding a workout by hand follows the own parameters.
- `workout-routines`: removed, replaced by `training-plans`.

## Non-goals
- **Ready-made plans:** the user does not want starter plans; the groups stay as the quick choice.
- **Own exercises and the same exercise twice in one session:** the package has a fixed catalogue with each exercise once.
- **Different targets for the sets of one exercise:** one target per set keeps the form short.
- **Records for each weight or modifier:** the user said it does not matter, so all results of one kind count together.
- **Editing the results of a saved workout (H04) and the 16-week regularity chart (H01):** the package keeps the H screens only as reference.
- **Reading a distance from a treadmill, GPS or a watch:** outside the purpose of the application.
- **Sharing a plan with a link (R02):** the package puts it outside the scope.
- **Covers of plans:** they need pictures, so they come with the change `sculpture-pictures`.

## Assumptions
- Limits: 1–20 sets, 1–100 repetitions, 1 s–180 min, 1 m–100 km, rests 0–600 s, weight up to 500, incline up to 100, texts up to 90 characters, plan names up to 54.
- The preparation and the short break for changing sides stay, as shared settings. The package does not mention them.
- Cat-Cow and Thread the Needle with a target in repetitions keep their guided pace and are not asked about afterwards.
- Installing, working offline and saving an interrupted session stay, although the package does not show them.
- The estimated time stays in the session panel, although the mockups show only exercises and sets.

## Open questions
None blocking.

## Impact
`src/exercises/`, `src/training/`, `src/session/`, `src/history/`, `src/settings/`, `src/statistics/`, `src/backup/`, `src/app/`; `src/routines/` is replaced by `src/plans/`; new `src/parameters/`. Saved workouts stay readable. The backup gets format version 2, because an older version of the application would call the new workouts damaged.
