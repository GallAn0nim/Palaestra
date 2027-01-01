# Design

## Context
All dialogs use `src/shared/Dialog.tsx`. The whole `<dialog>` scrolls, so its header and footer scroll away. The statistics page has two columns that become one below 760 px, with the calendar column first. `formatClock` writes both running clocks and finished lengths.

## Goals / Non-Goals

**Goals:**
- One fix in each shared place instead of a fix in every dialog or panel.

**Non-Goals:**
- Changing the content of dialogs or panels.

## Decisions

### The middle of the dialog scrolls
The open dialog becomes a flex column, and only the body has `overflow: auto`. Below 400 px of height the present behaviour returns. The display is set only on `[open]`, so that a closed dialog stays hidden.
- *`position: sticky` for header and footer:* rejected, a focused field can end up under them.
- *Changing only the settings and the workout form:* rejected, the next long dialog would have the same fault.

### Order through the document, position through the grid
The week panel becomes the first element of the layout, before the calendar group. On wide screens grid placement puts it at the top of the right column. The second row takes the free height, so the panels under the week keep their place.
- *CSS `order` on phones:* rejected, screen readers and Tab would follow a different order than the eye.
- *Rendering the panel twice:* rejected, two copies to keep the same.

### The button to the current month is removed, not hidden
It is not rendered in the current month. Because the pressed button disappears, the focus moves to today.
- *Keeping it disabled:* rejected, it looks like a control and does nothing most of the time.

### `formatDuration` next to `formatClock`
A new function in `src/shared/` writes finished lengths with the existing texts for hours, minutes and seconds, because the session and the statistics both use it. `formatClock` stays for running time. `formatHours` stays for the totals of the month, which leave seconds out.
- *Changing `formatClock`:* rejected, "1 min 30 s" is slow to read during a rest.

## Risks / Trade-offs
- [The keyboard of a phone lowers the visible height] → the dialog uses `dvh`; the form for adding a workout is checked by hand on a phone.
- [Two rows in the grid may leave a gap under the week when the calendar is high] → checked at 1440 px with a day open.
