# Design

## Context
`Routine.exerciseIds` is already a list, but `parseRoutine` and `getRoutineExercises` sort it by the catalogue. `buildStages` keeps the order it receives. The selection on the start page is stored as a list and is also sorted by the catalogue after every change. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:**
- One rule for the order, used by the form, the plan and the session.
- Stored data stays readable by the older and the newer version.

**Non-Goals:**
- A general sortable list for other pages.

## Decisions

### One function decides the order
`src/routines/` gets one pure function: exercises of the routine come first, in its order, and all others follow in the order of the catalogue. The form uses it when saving, with the earlier state of the routine, and the start page uses it with the chosen routine. A removed exercise that is added again therefore returns to its place.
- *Rejected: adding at the end of the stored list.* The result would depend on the sequence of clicks, and ticking an exercise off and on by mistake would move it.

### The selection stays a set
The start page calculates the order from the selected exercises and the chosen routine. The stored selection does not change, and a new order of a chosen routine applies at once without touching exercises changed for the session.
- *Rejected: storing the selection in order.* It would have to be rewritten after every move, also from another tab.

### `parseRoutine` keeps the stored order
It drops unknown and repeated exercises and no longer sorts. Routines stored so far were sorted when they were saved, so nothing has to be migrated.
- *Rejected: a separate field with the order.* Two lists could contradict each other.

### Details have an own address
`#/routines?routine=<id>`, as the statistics do with the month and the day. Back and a refresh work, and the page is found in the header under Routines. An unknown id shows the list.
- *Rejected: a dialog.* Dragging inside a scrolling dialog is harder on a phone, and the form would open on top of it.
- *Rejected: rows that unfold in the list.* Two scrolling lists in one, and no address.

### Own dragging with Pointer Events
One set of events serves a finger, a mouse and a pen. Dragging starts only on the handle, which has `touch-action: none`, so the rest of the row scrolls the page. The order is saved on release; a cancelled pointer or Escape restores it. Near the upper and lower edge the page scrolls, because 14 rows do not fit a phone.
- *Rejected: HTML drag and drop.* It does not work reliably with touch.
- *Rejected: a library such as dnd-kit.* A new dependency for one short list of rows of similar height; the buttons already cover the keyboard.

### Buttons are the accessible way
Each row has buttons for moving up and down, named after the exercise. The handle is only for a pointer and is hidden from screen readers. After a move the focus stays on the moved exercise, and the new position is announced. At the end of the list, where the used button stops working, the focus goes to the other one.
- *Rejected: moving with arrow keys on the handle.* It has to be explained, and buttons do not.

### Moves are saved at once
There is no draft and no Save button. The existing notice tells when the browser refuses to store routines.
- *Rejected: Save and Cancel.* One more step, and a question when leaving with unsaved changes.

## Risks / Trade-offs
- [Dragging clashes with scrolling or selecting text on a real phone] → Dragging only from the handle; tested with touch in both engines and by hand on Android. If it fails there, the buttons still do everything.
- [Two tabs change the same routine] → A move names the exercise and its new place and is applied to the newest state. The last change wins, as for every change of a routine.
- [The estimated time can change a little with the order] → Correct: the break after an exercise depends on its group, and there is none after the last one.
- [Little room at 375 px for the name, the handle and two buttons] → The name and the length stand in two lines; checked in both languages.
