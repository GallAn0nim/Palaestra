# Design

## Context
All colours are already custom properties in `src/shared/tokens.css`; no component names a colour. The figure uses its own `--figure-*` tokens. Only one theme exists.

## Goals / Non-Goals
**Goals:** a theme is a set of token values; components do not know which theme is active.

**Non-Goals:** a new component library.

## Decisions

### Themes as token sets
`:root` holds the dark values, `:root[data-theme='light']` the light ones, each with its `color-scheme`.

| Role | Obsidian & Bronze | Marble & Terracotta |
|---|---|---|
| background | #101110 | #f6f2e9 |
| panel | #191a18 | #fffcf6 |
| raised panel | #212220 | #f4efe6 |
| selected surface | #32291f | #f5e5d9 |
| decorative line | #363733 | #dcd3c6 |
| border of controls | #7c796e | #8a7d6c |
| text | #f6f1e8 | #252421 |
| muted text | #b5b4ab | #6c6259 |
| accent, strength | #e0ab6b | #a74424 |
| text on the accent | #21170b | #ffffff |
| mobility | #acc392 | #566d37 |
| cardio | #a1c3e1 | #385f85 |
| error | #ef9a80 | #ae3a27 |

Calculated contrast: every text colour reaches at least 4.5:1 on all four surfaces, and the border of controls at least 3:1. The line colour of the package reaches only 1.2–1.6:1, so it stays for decoration.
- *`prefers-color-scheme`:* rejected, because the person chooses the theme in the application.

### No flash of the other theme
The theme is stored under its own key. A few lines in the head of `index.html` read it and set `data-theme` and `theme-color` before anything is drawn. React changes both later. The installed application has one fixed start colour in its manifest, the dark one, because a manifest cannot follow a choice.

### Fonts
Manrope (400, 700) for text, Barlow Condensed (700) for the clock and large numbers, Playfair Display (400) for the name in the header. All are under the SIL Open Font License; the licence texts lie next to the files. They are reduced to Latin with Polish letters and stored as WOFF2, so they are precached with the application. `font-display: swap`, with system fonts as the fallback.
- *Loading from a font service:* rejected, because the application makes no external requests.
- *The full TTF files:* rejected, because they are about 0.5 MB together.

### Shape
Corners 9 px for controls, 12 px for cards, 16 px for panels; 1 px lines, no shadows except above the page. Titles 40 px on wide screens and 28 px on a phone. A row of a Greek key pattern in the accent colour, drawn with an inline SVG mask, closes the head of the main pages. The logo is the letter P as columns, drawn as SVG; the icons of the installed application are made from it.

### Layout
On wide screens the catalogue and the session stand next to each other, the details of a plan next to its actions, and the exercise next to its clock. Up to 760 px everything is one column. The present breakpoints stay.

### Figure
Only the `--figure-*` tokens change: light grey marble with dark shorts in the dark theme, bronze with dark shorts in the light one. Highlighted muscles use the accent colour of the theme, and are still named in text.

### Backup
`theme` is an optional part of format version 3. Replacing everything restores it; adding leaves it.

## Risks / Trade-offs
- [Many CSS files change at once] → the tokens come first with the old names, so each screen can follow in its own task and the application stays usable in between.
- [The light theme was never tested before] → an end-to-end test visits every page in both themes and checks contrast with calculated colours.
