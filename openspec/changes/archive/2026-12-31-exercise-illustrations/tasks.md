# Tasks

## 1. Body and movement

- [x] 1.1 Implement the body model: bone lengths, inverse kinematics, poses, interpolation, projection, and the checks for lengths, joint range, contact and floor
  - deps: —
  - files: src/figures/geometry/
  - spec: exercise-illustrations / Requirements: Believable body, Steady contact, Two matching views
  - accept: unit tests with a push-up and a squat cover "Constant proportions", "Joint range", "Push-up"; a deliberately wrong pose fails the checks
- [x] 1.2 Implement drawing: shaped limbs, trunk, head, hands, feet, clothing, light, depth, shadow, highlighted muscles, equipment, and the development-only gallery
  - deps: 1.1
  - files: src/figures/drawing/, src/figures/gallery/, src/shared/tokens.css, vite.config.ts
  - spec: exercise-illustrations / Requirements: Believable body, Highlighted muscles, Readable everywhere
  - accept: the gallery shows the details listed under "Drawing" in design.md; the gallery is not part of the production build

## 2. Exercises

- [x] 2.1 Pose Push-ups, Squats and Hollow Hold, and compare them with the accepted sample
  - deps: 1.2
  - files: src/figures/poses/push.ts, src/figures/poses/squat.ts, src/figures/poses/hollow.ts, src/figures/poses/index.ts, src/figures/poses/poses.test.ts
  - spec: exercise-illustrations / Requirements: Believable body, Steady contact, Highlighted muscles
  - accept: all geometry checks pass; Hollow Hold lies on its back; the gallery matches the style of `docs/reference/illustration-sample.png`
- [x] 2.2 Pose the remaining 11 exercises with their views, areas and equipment
  - deps: 2.1
  - files: src/figures/poses/
  - spec: exercise-illustrations / Requirements: Every exercise is illustrated, Correct side, Steady contact
  - accept: geometry checks pass for all 14 at 20 moments of the cycle; "Right side of Couch Stretch"; the user accepted a screenshot of the whole gallery

## 3. Use in the application

- [x] 3.1 Add the still and the animated illustration components, with names of views, tips, areas and descriptions in both languages
  - deps: 2.1
  - files: src/figures/ExercisePicture.tsx, src/figures/ExercisePicture.module.css, src/figures/ExerciseMotion.tsx, src/figures/ExerciseMotion.module.css, src/figures/ExerciseMotion.test.tsx, src/figures/texts.ts
  - spec: exercise-illustrations / Requirements: Movement, Animations turned off, Two matching views, Readable everywhere
  - accept: scenarios "Pause", "Squats without animation", "Screen reader", "Lowest point of a push-up"; nothing is scheduled while hidden or paused
- [x] 3.2 Show illustrations on the cards, in the details and in the session, including breaks and sides
  - deps: 2.2, 3.1
  - files: src/training/, src/session/SessionPage.tsx, src/session/SessionPage.module.css, src/session/SessionPage.test.tsx, e2e/illustrations.spec.ts
  - spec: exercise-illustrations / Requirements: Every exercise is illustrated, Correct side, Movement, Highlighted muscles
  - accept: scenarios "Cards", "Break", "Cat-Cow in the session", "Right side of Couch Stretch", "Squats"; timer and controls are visible without scrolling on a 375 × 812 screen; checked in the browser at both widths
