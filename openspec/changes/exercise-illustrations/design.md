# Design

## Context
The draft draws 13 points per pose by hand, separately for each view. A throwaway sample made during research confirmed another approach: one 3D pose, projected to any view and drawn as layered SVG. The sample image and its code are in `docs/reference/` (`illustration-sample.png`, `illustration-sample.html`). The code shows the idea only; it is rough, covers four exercises and must not be copied unchanged.

## Goals / Non-Goals

**Goals:**
- Correctness that tests can check: lengths, joint range, contact.
- The style of the sample, which the user accepted, in the application's colours.

**Non-Goals:**
- A general 3D engine. Only what 14 exercises need.

## Decisions

### One 3D pose, projected into both views
- *Separate drawings for each view (draft):* rejected, the views contradict each other.
- *Three.js with a rigged human model:* rejected. The most realistic, but it adds a large library and a model file to a small offline application, needs animation work in a 3D tool, and drains the phone more during a session. The user considered it and chose the drawn figure.
- *Ready-made pictures, video or generated images:* rejected, licences, size, and 14 exercises that would not look like one series.

### Pose from targets and inverse kinematics
A pose gives the pelvis position, the direction and sideways axis of the lower and upper trunk, the head direction, and for each side the wrist and ankle targets, hand and foot directions, and where the elbow or knee points. Two-bone inverse kinematics calculates elbows and knees. Bone lengths are constants (body height 175 cm). The sideways axis is explicit, because lying on the back, on the front and standing differ only by it.
- *Joint angles:* rejected, planted hands and feet slide unless every angle is tuned.

### Movement
A movement is 2–4 poses, a period and easing. Targets are interpolated, not joints, so contact points stay still. Run and walk use more poses. In the session the phase comes from the stage's elapsed time; in the details, from its own clock.

### Drawing
SVG, viewBox in centimetres. From the back to the front: floor and soft shadow, equipment, limbs and trunk sorted by depth, each with an outline, base colour, soft light, clothing and highlighted muscles clipped to the body. Far limbs are darker. Each limb is a chain of circles of different radius joined into one outline, which gives a calf, a knee and a thigh their shape.
- *Canvas:* rejected, blurry when scaled and invisible to assistive technology.
- React renders the structure once; the animation then changes only path attributes through references, so React does not re-render on each frame. Animation stops when hidden, paused or finished. Target: under 4 ms per frame for both views on a laptop.

The sample sets the style. Details to finish where it is still rough: a natural trunk outline with chest, waist and hips from the side and the front; hands with a thumb that lie flat or grip; feet with a sole; visible face direction; muscle areas with the shape of the muscle, not capsules; no outline between parts of one limb.

### Joint range used by the tests
Elbow and knee: 0° (straight) to 155° of bend. No bend backwards. Measured at 20 moments of each cycle.

### Views and highlighted areas
| Exercise | View 1 | View 2 | Main areas | Equipment |
|---|---|---|---|---|
| `push` | side | three-quarter front | chest, triceps, front of shoulders | — |
| `row` | side | three-quarter back | back, biceps, back of shoulders | door frame |
| `squat` | side | three-quarter front | front of thighs, buttocks | — |
| `hollow` | side | three-quarter from above | abdomen | — |
| `hang` | front | side | forearms, back | bar |
| `cat` | side | three-quarter front | spine, abdomen | — |
| `thread` | side | front | upper back, back of shoulder | — |
| `dog` | side | three-quarter back | back of thighs, calves, shoulders | — |
| `couch` | side | three-quarter front | front of hip, front of thigh | wall |
| `deep` | side | front | inner thighs, buttocks, ankles | — |
| `horse` | front | side | inner thighs, front of thighs, buttocks | — |
| `ninety` | three-quarter front | from above | buttocks, outer hip | — |
| `run` | side | three-quarter front | thighs, buttocks, calves | — |
| `walk` | side | three-quarter front | calves, buttocks | — |

The tips under the views come from the draft (`viewInfo`), adapted where the view changed.

### Accepting the look
A development-only gallery page shows all exercises, both views, at start, middle and end. Tests prove correctness; the user accepted the style on the sample and looks at the finished gallery once, at the end of task 2.2. Three exercises are finished first, so that problems of the body are found before the other eleven are posed.

## Risks / Trade-offs
- [Sorting whole limbs by depth can fail when limbs cross, as in Thread the Needle or 90/90] → a pose may correct the order of single parts; the gallery makes errors visible.
- [The finished figures drift away from the accepted sample] → compare the gallery with `docs/reference/illustration-sample.png` in tasks 1.2 and 2.1.
- [Many SVG paths on an old phone] → pictures on cards are still; only two figures move at a time.
