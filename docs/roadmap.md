# Roadmap

| # | Change | Summary | Depends on | Status |
|---|---|---|---|---|
| 1 | training-session | App foundation, exercises, selection, guided session, settings, Polish and English, publishing to GitHub Pages | — | specified |
| 2 | exercise-illustrations | Animated illustrations from one body model, two views, highlighted muscles | 1 | specified |
| 3 | workout-history | Saving workouts, resume after an interruption, one-tap reps, export and import | 1 | specified |
| 4 | statistics | Calendar, weekly targets, streaks, totals, progress, adding and deleting workouts | 3 | specified |
| 5 | offline-install | Installing on a phone or computer, working offline, updates | 4 | specified |

Changes 2 and 3 can run in parallel after 1; both touch `SessionPage`, so their integration tasks (2: 3.2, 3: 2.2 and 3.2) are merged one after another. Changes 4 and 5 follow in order, because the offline test ends in the calendar.

## Later ideas, not specified
- Richer illustrations: more key poses, smoother movement, breathing in holds. The user wants to spend more time on this after the first version.
- A reminder when the last backup is old.
- Own exercises and own weekly targets.
- Automatic sync, which would need a server.
