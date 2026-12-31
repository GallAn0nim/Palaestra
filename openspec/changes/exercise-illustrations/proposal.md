# Proposal

## Why
The draft's figures were only placeholders. Limb lengths change between poses, and each view was drawn separately, so some views contradict each other or show impossible positions (Push-ups and 90/90 from above). Someone who does not know an exercise must be able to learn it from the picture.

## What Changes
- One well-proportioned body with shaped limbs, clothing, hands and feet, in place of stick figures, in the style the user accepted (`docs/reference/illustration-sample.png`).
- Two views of every exercise that always show the same moment of the same movement.
- Working or stretched muscles highlighted in the picture and named in text.
- Smooth animation for exercises with movement; a clear still picture on cards.
- Equipment drawn where it matters: door frame, bar, wall.

## Capabilities

### New Capabilities
- `exercise-illustrations`: how each exercise is shown in pictures and motion, and how correct those pictures must be.

### Modified Capabilities
None. The start page, details and session get the pictures; what they do does not change.

## Non-goals
- **Turning the figure by hand:** two chosen views explain the movement; free rotation adds controls during training.
- **Realistic 3D person, photos or video:** heavy to load, hard to keep consistent, and licences are a problem in a public repository.
- **Choice of body type, sex or clothing:** one neutral figure.
- **Showing typical mistakes:** the cues cover them in the MVP.
- **Breathing or other motion in still holds:** a hold is shown as a hold. Richer animation is a later step in the roadmap.

## Assumptions
- The highlighted areas in design.md are general knowledge and need the user's review; they are not medical advice.

## Open questions
None blocking.

## Impact
New folder `src/figures/`; the card, the details and the session screen each get a picture. No new dependency and no image files to load.
