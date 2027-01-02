# Design

## Context
The package holds sheets of 1536 × 1024 px with several pictures on each. Cards now show a still pose of the figure drawn as SVG. The package itself is not in the repository.

| Picture | In the package | Usable |
|---|---|---|
| push, cat, run | 768 × 512 or 512 × 512 px, both themes | yes |
| thread, dog, couch, deep, horse, ninety | about 384 × 341 px, both themes | yes, for cards |
| row, squat, hollow, hang | about 120 px wide, cut from a mockup | no |
| walk | none | no |
| three covers | 768 × 341 px, both themes | yes |
| bust | about 700 px wide, cut from a mockup | yes, at that size |

## Goals / Non-Goals
**Goals:** a missing picture never leaves an empty card; the application stays small enough to be stored offline.

**Non-Goals:** processing pictures during the build.

## Decisions

### Ready files, one per picture and theme
The sheets are cut once by hand-run tools into `src/pictures/<name>-<theme>.webp` and committed. The sheets are not. An exercise picture is at most 400 px wide, a cover 768 px.
- *The sheets with CSS positions, as in the prototype:* rejected, because the five sheets are about 11 MB and every card would load them.

### Both themes as files
Only the pictures of the chosen theme are drawn, and both are stored for offline use, so the theme can be switched without a connection.
- *One picture with a CSS filter:* rejected, because marble on black does not turn into bronze on cream.

### One component with a fallback
`ExercisePicture` shows the sculpture when there is a file for the exercise and the still figure otherwise. Adding one of the missing pictures later means adding two files and one line. The place has a fixed size, so nothing moves while a picture loads. A picture that cannot be loaded is replaced by the figure.

### Cover
`Plan` gets an optional `cover: 'mountains' | 'dawn' | 'discus'`. A plan without one gets it from its groups when it is shown, so no conversion and no new backup version are needed. Duplicating copies it.

## Risks / Trade-offs
- [Sculptures and the figure next to each other look uneven] → accepted by the user until the five pictures exist.
- [The offline storage grows by about 1.5 MB] → the limit for a file and for all is checked by a test.
