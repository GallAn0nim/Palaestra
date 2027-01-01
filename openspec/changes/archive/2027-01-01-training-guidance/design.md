# Design

## Context
`src/statistics/weeklyTargets.ts` already counts the days of a week and the streaks. The session keeps its stages in `SessionState.stages`, and the kept progress contains them. The summary already receives the earlier workouts without the current one. On a phone the rest screen is nearly full when the question about repetitions is shown.

## Goals / Non-Goals

**Goals:**
- One calculation of the week for the start page, the summary and the statistics.
- No change in the format of saved data.

**Non-Goals:**
- A general recommendation engine or a training plan.

## Decisions

### A folder `src/week/` for the progress of the week
The calculation, the targets, the list of the three groups with its marks and the hook for today's date move there from `src/statistics/`, because three features now use them. The functions for calendar days move to `src/shared/`. The move is its own task without a change of behaviour.
- *Importing from `src/statistics/`:* rejected, the start page and the session would depend on the internals of another feature.
- *Counting again on the start page:* rejected, two copies of one rule.

### The suggestion follows the missing days
Of the groups below their target and not done today, the one with the most missing days is suggested, with ties in the order of the catalogue. A group done today is left out, because a day counts once.
- *The group not trained for the longest time:* rejected, it can suggest cardio although three days of mobility are missing.
- *Selecting the suggested preset automatically:* rejected, it would overwrite the remembered selection.

### Accepting uses the preset
The suggestion is a button with a pressed state that chooses the preset of the group. It stays in place after the choice, so the focus is not lost.
- *A button that also starts the session:* rejected, the person should see the plan first.

### Added time changes the current stage
A new session event, `extendBreak`, replaces the current break in `stages` with one that is 30 seconds longer. The clock is measured first, as for the other events, so a break that has just ended is not extended. Late countdowns, the clock, signals and the kept progress then work without a change, because they all read the stage.
- *A separate field with added seconds:* rejected, every reader of a planned length and the kept progress would have to know it.
- *An upper limit:* rejected, a long rest harms nothing and can be skipped.

### Three equal buttons in a break
Pause, "+30 s" and "Skip" stand in one row with the same quiet style. The labels are short so that they fit 375 px in both languages; "+30 s" and "Skip" have longer names for screen readers that start with the visible text. The preparation and the exercises keep their layout.
- *A second row:* rejected, it pushes the picture and the question about repetitions off the phone's screen.
- *Skip as a small link:* rejected, it is still used often and needs a target of 44 px.

### Comparison over the same sets
For each exercise with repetitions or holds, the latest earlier workout with a value for one of the same set numbers is used, and only sets with a value in both workouts are summed. A record compares the best single set, as the progress chart does.
- *Comparing the totals:* rejected, one set without a count would look like a drop.
- *Comparing only the best set:* rejected, 14, 12, 11 after 14, 9, 8 would look like no progress.

### No streak
With a current row of 0 the panel lists the missing days per group. The days left, today included unless the group was done today, decide whether the targets can still be reached; otherwise the panel names Monday.
- *Hiding the streak at 0:* rejected, the person would not learn that streaks exist or how to start one.

### Default preparation of 10 seconds
Only the person's own changes are stored, so the new default reaches everybody who never changed it, and an own value stays.
- *Only for new people:* rejected, it needs a migration to keep a value nobody chose.

## Risks / Trade-offs
- [The history is read on the start page, so the panel appears a moment later and moves the page] → the presets must not move after the first paint: nothing is drawn below the title until the history is read or fails, which takes one local read.
- [Three buttons in a row are narrow in Polish] → checked at 375 px in both languages.
- [Existing tests expect 3 seconds of preparation] → updated together with the default, without weakening them.
