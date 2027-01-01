# Roadmap

| # | Change | Summary | Depends on | Status |
|---|---|---|---|---|
| 1 | training-session | App foundation, exercises, selection, guided session, settings, Polish and English, publishing to GitHub Pages | — | done |
| 2 | exercise-illustrations | Animated illustrations from one body model, two views, highlighted muscles | 1 | done |
| 3 | workout-history | Saving workouts, resume after an interruption, one-tap reps, export and import | 1 | done |
| 4 | statistics | Calendar, weekly targets, streaks, totals, progress, adding and deleting workouts | 3 | done |
| 5 | offline-install | Installing on a phone or computer, working offline, updates | 4 | done |
| 6 | usability-fixes | Dialog buttons always in view, this week first on a phone, lengths of time with units | 4 | done |
| 7 | training-guidance | Progress of the week and a suggestion on the start page, longer breaks on request, comparison and records on the summary | 6 | done |
| 8 | workout-routines | Own workout routines with own durations, routines in the backup, logo as a link, weekly targets hidden behind a switch | 7 | done |
| 9 | combine-presets | Groups on the start page add up, and a second click switches a group or a chosen routine off | 8 | done |
| 10 | routine-details | Details of a routine on an own page, with an own order of its exercises by dragging or buttons | 9 | specified |

Changes 2 and 3 can run in parallel after 1; both touch `SessionPage`, so their integration tasks (2: 3.2, 3: 2.2 and 3.2) are merged one after another. Changes 4 and 5 follow in order, because the offline test ends in the calendar. Change 7 follows 6, because both touch the statistics page and the summary.

## Later ideas, not specified
- Richer illustrations: more key poses, smoother movement, breathing in holds. The user wants to spend more time on this after the first version.
- A reminder when the last backup is old.
- Own exercises and own weekly targets.
- Automatic sync, which would need a server.
