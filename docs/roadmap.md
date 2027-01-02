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
| 10 | routine-details | Details of a routine on an own page, with an own order of its exercises by dragging or buttons | 9 | done |
| 11 | parameters-and-plans | Sets, targets, modifiers and rests for every exercise, own defaults, plans in place of routines, distance and focus mode in the session | 10 | specified |
| 12 | training-goals | Own goals by day, week or month in place of the fixed weekly targets | 11 | specified |
| 13 | full-backup | Everything in the backup, adding or replacing, a reminder every 10 sessions | 12 | specified |
| 14 | new-look | Two themes, new fonts and layout, recoloured figure | 13 | specified |
| 15 | sculpture-pictures | Sculptures on the cards, covers of plans, the bust in the page heads | 14 | specified, waits for the right to publish the pictures |

Changes 2 and 3 can run in parallel after 1; both touch `SessionPage`, so their integration tasks (2: 3.2, 3: 2.2 and 3.2) are merged one after another. Changes 4 and 5 follow in order, because the offline test ends in the calendar. Change 7 follows 6, because both touch the statistics page and the summary. Changes 11 to 15 follow in order: each uses data or screens of the one before, and the functions come before the look.

## Later ideas, not specified
- Richer illustrations: more key poses, smoother movement, breathing in holds. The user wants to spend more time on this after the first version.
- Sculptures of rows, squats, hollow hold, bar hang and walk, when the pictures exist.
- Editing the results of a saved workout, and a chart of regularity over 16 weeks.
- Own exercises.
- Automatic sync, which would need a server.
