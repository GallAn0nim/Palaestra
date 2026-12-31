# Proposal

## Why
The "Winter Base 2027" draft proves the idea of a guided home workout, but it is one HTML file in one language that cannot grow. Palaestra needs a solid base with the same training experience before history, statistics and better illustrations can be added.

## What Changes
- New application with a start page: 14 exercises in three groups, presets, own selection, a summary of the planned session.
- Exercise details with dose and technique cues.
- Guided session: preparation, sets, sides, rests, countdowns, sounds, pause, skip, early end, summary.
- The screen stays on while a timer runs, and timers stay correct after the phone was locked.
- Settings remembered on the device.
- The whole interface in Polish and English.
- Checks on every pull request and publishing to GitHub Pages from `master`.

## Capabilities

### New Capabilities
- `exercise-library`: browsing exercises and choosing what goes into the session.
- `guided-session`: running a chosen session stage by stage, from preparation to the summary.
- `app-settings`: durations, sounds and animation preferences remembered on the device.
- `app-language`: Polish and English interface, detection and switching.
- `site-publishing`: how a released version reaches the public address.

### Modified Capabilities
None.

## Non-goals
- **Illustrations:** they come with `exercise-illustrations`; the draft's figures are not ported, because they will be replaced.
- **Saving workouts, resuming, reps:** they come with `workout-history`. Until then the summary is shown but not kept.
- **Statistics page and its navigation entry:** come with `statistics`.
- **Creating or editing exercises:** the fixed set is enough for the MVP.
- **Changing the number of sets or the hold times:** the draft fixes them too; only run and walk time can be changed.
- **Light theme:** the draft is dark only.
- **Voice prompts:** sounds are enough.

## Assumptions
- Exercise names that are English in the draft (Hollow Hold, Cat-Cow, Thread the Needle, …) stay English in both languages.
- Animations are on by default unless the system asks for reduced motion. The draft always started with them on.
- After a locked phone, a stage that ended more than 5 seconds earlier counts as done and the session pauses before the next stage.
- "Do upadku technicznego" is translated as "until your form breaks down".

## Open questions
None blocking.

## Impact
New code in an empty repository: `src/`, build, lint and test setup, GitHub Actions workflows. The repository setting "Pages source: GitHub Actions" must be switched on once, after the GitHub repository exists.
