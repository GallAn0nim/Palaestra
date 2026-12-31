# Design

## Context
The application is a static build under `/Palaestra/` with no external requests, so everything it needs is known when it is built. The history is in IndexedDB and is independent of the stored application files.

## Goals / Non-Goals

**Goals:**
- All files stored in advance; updates under the person's control.

**Non-Goals:**
- Caching at run time. There is nothing else to load.

## Decisions

### `vite-plugin-pwa` with a generated service worker
It creates the manifest and stores all build files in advance with the correct sub-path.
- *Own service worker:* rejected, mistakes in replacing old files are common and hard to repair on users' devices.

### Asking before an update
`registerType: 'prompt'`. The offer is a quiet message on the start and statistics pages. `App` does not show it while a session or its summary is active.
- *Automatic update:* rejected, a reload could interrupt a workout.

### Installing
`beforeinstallprompt` where it exists; otherwise instructions for iPhone and iPad, and a general hint for other browsers. An installed application is recognised by its display mode.
- *A banner on the start page:* rejected, it gets in the way of training. The settings are the place.

### Manifest
Name Palaestra, `display: standalone`, `start_url` and `scope` `/Palaestra/`, dark theme colours, icons 192, 512 and maskable, plus the Apple touch icon, all made from one SVG mark. The description is in English, because a manifest has one language.

## Risks / Trade-offs
- [A faulty service worker keeps serving an old version] → the end-to-end test covers an update from one build to the next; README describes how to remove it in an emergency release.
- [Tests cannot prove installing on a real phone] → listed as a check by hand.
