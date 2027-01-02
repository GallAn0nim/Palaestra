# Proposal

## Why
The application still has the dark green look of the draft page. The person has prepared a new identity inspired by ancient sculpture, in a dark and a light version, and wants every screen to follow it.

## What Changes
- Two themes, Obsidian & Bronze (dark) and Marble & Terracotta (light), which the person can switch.
- New colours, fonts, logo, ornament and layout on every screen, as in the package.
- The animated figure is recoloured as marble in the dark theme and bronze in the light one.

## Capabilities

### New Capabilities
- `app-appearance`: the themes, switching them, and what must stay readable in both.

### Modified Capabilities
None. The behaviour of the screens does not change.

## Non-goals
- **Sculpture pictures, the bust in the header and covers of plans:** they come with the change `sculpture-pictures`, which waits for the pictures and the right to publish them.
- **Following the light or dark setting of the system:** the package has an own switch.
- **Further themes or own colours:** not asked for.
- **A large button for skipping a rest (W03):** during a break all controls keep equal weight, as the person decided earlier.

## Assumptions
- The dark theme is the first one for everybody, also after the update.
- On a phone the theme is switched only in the settings, because the header holds five pages.
- Field borders are stronger than in the mockups, because the colour of the package does not reach the contrast needed.
- Screens without a mockup, such as the update notice and the group buttons, follow the same style.
- Restoring the default settings leaves the theme alone, like the language.

## Open questions
None blocking.

## Impact
`src/shared/tokens.css`, `src/shared/global.css`, the CSS modules of all screens, `src/figures/` (colours only), `index.html`, `vite.config.ts`, icons in `public/icons/`, font files in `src/shared/fonts/`, and an optional theme in the backup.
