# Palaestra

## Goal
Palaestra guides one person through short home workouts (strength, mobility, cardio), remembers every completed workout, and shows whether they train regularly and get stronger. It grows out of the "Winter Base 2027" draft page, which guides a session well but forgets it as soon as the summary closes.

## Users and roles
- **The person training:** picks exercises, runs the session, records reps, reviews statistics, moves the history between devices. There are no accounts and no other roles.

## MVP
- 14 exercises in three groups, presets, own selection, guided session with timers and sounds, in Polish and English.
- Clear animated illustrations: one consistent body, two views, working muscles highlighted.
- Workout history kept on the device, resume after an interruption, reps recorded with one tap, export and import to a file.
- Statistics: month calendar, weekly targets, streaks, totals and progress per exercise, manual corrections.
- Installable on a phone, works offline, keeps the screen on while a timer runs.
- Hosted on GitHub Pages, with no server.

## Next version
Specified on 2 January 2027 as five changes, see the roadmap:
- Own parameters for every exercise: sets, a target in repetitions, time, distance or to failure, weights and other modifiers, rests.
- Plans that keep these parameters, and own default values.
- Own goals for a group or an exercise by day, week or month.
- A backup of everything, and a reminder to make it.
- Two themes inspired by ancient sculpture, Obsidian & Bronze and Marble & Terracotta.

## Non-goals
- **Accounts and automatic sync:** they need a server; a backup file moves the history instead.
- **Editing exercises:** the draft's fixed set is enough. Own routines, built from this set, were added after the MVP, and become plans with parameters in the next version.
- **Heart rate, GPS, calories, wearables:** outside the purpose, and unreliable from a web page.
- **Reminders and push notifications:** they need a server.
- **Social features and sharing results or plans:** a personal tool.
- **Ready-made plans:** the groups of exercises are the quick start.
- **Languages other than Polish and English.**

## Success criteria
- A workout finished on the phone is still in the calendar the next day, and appears on the computer after one export and one import.
- Closing the app in the middle of a session loses at most the current stage.
- Recording reps after a set takes one tap in the usual case.
- A person who has never done an exercise understands the movement from the illustration and the cues.
- The calendar and the weekly targets answer "did I train enough this week?" at a glance.

## Assumptions
- One person uses one browser profile; histories of several people are not kept apart.
- Until the change `training-goals`, weekly targets are fixed: strength on 2 days, mobility on 3 days, cardio on 1 day. They come from the draft (2×, 3–5×, 1×).
- The exercise descriptions and highlighted muscles are general guidance, not medical advice.
