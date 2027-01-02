# Proposal

## Why
The new identity rests on ancient sculpture. The colours and fonts come with `new-look`; this change adds the pictures: sculptures on the cards of exercises, the bust in the page heads and covers of plans.

## What Changes
- Cards show a still sculpture of the exercise, marble in the dark theme and bronze in the light one.
- The details and the session keep the animated figure with two views and highlighted muscles.
- An exercise without a picture of its own shows the recoloured figure on its card.
- The person chooses one of three covers for each plan: mountains, dawn or a discus thrower.
- The heads of the main pages show a bust.

## Capabilities

### New Capabilities
- `plan-covers`: choosing and showing the cover of a plan.

### Modified Capabilities
- `exercise-illustrations`: sculptures on the cards.

## Non-goals
- **Sculptures in the details and the session:** they would lose the movement, the second view and the highlighted muscles.
- **Own pictures as covers:** they would have to be stored and backed up.
- **Choosing the picture of an exercise:** not asked for.

## Assumptions
- Existing plans get a cover by their main group: strength the discus thrower, mobility the dawn, cardio the mountains. With equal numbers the first of these counts.
- Pictures are decoration. Every one of them has the same information next to it as text.

## Open questions
- **The right to publish the pictures.** The repository is public. Nothing from the package is added to it until the user confirms this. Blocks tasks 1.1 and 2.1, and no other change.
- **Five missing pictures:** rows, squats, hollow hold, bar hang and walk exist only as small cuts from a mockup or not at all. Not blocking, because these cards show the figure until then.
- **A larger bust:** the one in the package is cut from a mockup. Not blocking; it is used at its own size.

## Impact
New pictures under `src/pictures/`, about 20 files of at most 60 kB and 1.5 MB together, which are also stored for working offline. `src/training/`, `src/defaults/`, `src/plans/`, and an optional cover in a plan.
