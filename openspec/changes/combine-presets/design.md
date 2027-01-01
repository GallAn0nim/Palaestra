# Design

## Context
`PresetBar` replaces the selection with `getPresetExercises(preset)`. `getActivePreset` finds the one preset equal to the selection, and `WeekGuide` uses it to mark the suggestion as chosen.

## Goals / Non-Goals

**Goals:**
- Whether a preset is marked is calculated from the selection, as now; nothing new is stored.

**Non-Goals:**
- Changing how the selection or the chosen routine is saved.

## Decisions

### A marked preset is removed, any other is completed
A preset is marked when all its exercises are selected. A click on a marked preset removes its exercises; a click on any other adds those that are missing. Everything follows the same rule, so a second click clears the selection.
- *Only adding:* rejected by the user, removing a group would need Clear and choosing the rest again.

### Presets and the suggestion see the selection without a routine
While a routine is chosen, they get an empty selection. No preset is marked then, and a click starts a new selection, without a separate rule for routines in each component.
- *Adding the group to the exercises of the routine:* rejected, the choice of the routine ends with the click, and its exercises would stay behind without their name and durations.

### A routine follows the same rule as a preset
A click on a chosen routine with all its exercises switches it off; a click on a changed one brings its exercises back first. The start page already knows whether the routine was changed.
- *Switching a changed routine off at once:* rejected, bringing its exercises back with one click is an accepted requirement.
- *Returning to the selection from before the routine:* rejected, it would need to be stored, and the presets do not do it either.

### The suggestion replaces the selection
It answers what to do today, so accepting it leaves exactly that group. It is marked only when the selection equals the group.
- *Adding the group like a preset:* rejected, on the first visit of the day yesterday's selection would stay in the session.

## Risks / Trade-offs
- [A person used to the old presets gets two groups instead of one] → the marked buttons and the plan show it, and a second click removes a group.
