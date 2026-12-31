# Design

## Context
`training-session` provides a pure session reducer, the session screen and the summary. The `Workout` and `StageResult` types, and why `date` is stored, are in `docs/architecture.md` ("Data model").

## Goals / Non-Goals

**Goals:**
- One place that turns a session into a `Workout`, one that validates it, one that stores it.
- Workouts never change after the summary, so importing needs no conflict rules.

**Non-Goals:**
- Screens for browsing the history; `statistics` adds them.

## Decisions

### IndexedDB for workouts, through `idb`
Database `palaestra`, store `workouts`, key `id`, index `date`. Functions: `saveWorkout`, `getAllWorkouts`, `addMissingWorkouts` (one transaction), `deleteWorkout`. After each change a small in-app notification lets open screens read again; `BroadcastChannel` does the same for other tabs.
- *`localStorage`:* rejected, see architecture: size limit and lost writes between tabs.
- *Plain IndexedDB without `idb`:* rejected, much more code for the same result.
- *Dexie:* rejected, a bigger library for one store.

### Identity from the start
The workout's UUID is created when the session starts and is part of the snapshot. Saving is "put by id", so saving twice, from two tabs or after a crash, gives one record. The snapshot is removed only after the save succeeded.
- *A new id when saving:* rejected, a crash between saving and cleaning up would give duplicates.

### Snapshot in `localStorage`
Key `palaestra:session`: id, start, stages with durations, results, current index, active seconds. Written after each stage, pause and rep answer. Synchronous writing also works while a page closes. Read once at start through validation.
- *Every second:* rejected, the requirement is to lose at most one stage.
- *IndexedDB:* rejected, a write may not finish while the page closes.

### Unfinished session found in another open tab
The offer also appears in a second tab while the first still trains. This is accepted: the shared id prevents duplicates; the last save wins.
- *Locking with the Web Locks API:* rejected for the MVP, one person rarely trains in two tabs.

### Suggested buttons as a pure function
`suggestReps(history, currentSession, exerciseId, setNumber)` returns the range and the last count. Order: same set number in the newest workout that has it, then the newest count of the exercise (the current session counts as newest), then none → 1–15. `REPS_AROUND_LAST = 4`, `FIRST_REPS_MAX = 15`, `REPS_MAX = 100`.
- *One count per exercise:* rejected, set 3 is usually weaker than set 1, so the buttons would often miss.

### Which exercises count repetitions
A property of the catalogue: `measure: 'reps' | 'hold' | 'none'`. `push`, `row`, `squat` are `reps`; `hollow`, `hang` are `hold`; all others `none`.

### Backup file
```json
{ "app": "palaestra", "formatVersion": 1, "exportedAt": "2027-01-15T18:30:00.000Z", "workouts": [] }
```
Import: size check → parse → `app` and `formatVersion` → every workout validated → one transaction that adds missing ids. The same validator checks records read from IndexedDB. It checks ids, a real calendar date, known exercises, numbers within limits and allowed values; unknown extra fields are dropped. Texts from the file are never shown as HTML.
- *CSV:* rejected, workouts contain nested stages.
- *Skipping damaged workouts and importing the rest:* rejected, the person would not notice the loss.
- *Replacing the history:* rejected, a file from the phone would erase workouts made on the computer.

### Saving and sharing
Sharing uses the Web Share API when `navigator.canShare` accepts the file; saving through a download is always there.
- *Writing to a cloud drive directly:* rejected, it needs accounts and external requests. The share sheet already reaches AirDrop, Drive and mail.

### Protected storage
`navigator.storage.persist()` is requested after the first saved workout, when the browser has a reason to agree.

### Changing the format later
`formatVersion` and the database version grow together, with one upgrade function per step, tested on a stored sample of each released version.

## Risks / Trade-offs
- [Safari may remove data of a site that was not used for some time; an installed application is treated separately] → request protection, explain backups, recommend installing (`offline-install`).
- [Some browsers do not share `.json` files] → `canShare` decides; saving always works.
- [A person exports on the phone and forgets the computer's workouts] → import joins both sides, so the direction does not matter.
