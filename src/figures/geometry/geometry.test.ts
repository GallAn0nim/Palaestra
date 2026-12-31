import { expect, test } from 'vitest';
import { hang } from '../poses/hang';
import { push } from '../poses/push';
import { squat } from '../poses/squat';
import { buildCamera, mirrorAngle, project } from './camera';
import { findProblems, getElbowBend, getKneeBend } from './checks';
import { getPoseAt } from './movement';
import { mirrorPose, type Pose } from './pose';
import { buildSkeleton } from './skeleton';
import { getDistance, type Vector } from './vector';

const PHASES = Array.from({ length: 20 }, (_, index) => index / 20);
const TOP = getPoseAt(push.movement, 0);
const STANDING = getPoseAt(squat.movement, 0);

test.each([
  { name: 'push-up', figure: push },
  { name: 'squat', figure: squat },
])('a $name is a possible movement', ({ figure }) => {
  const moments = PHASES.map((phase) => buildSkeleton(getPoseAt(figure.movement, phase)));

  expect(findProblems(moments, figure.contacts)).toEqual([]);
});

test('elbows bend at the bottom of a push-up and the knees at the bottom of a squat', () => {
  expect(getElbowBend(buildSkeleton(TOP).arms.right)).toBeLessThan(15);
  expect(getElbowBend(buildSkeleton(getPoseAt(push.movement, 0.5)).arms.right)).toBeGreaterThan(85);
  expect(getKneeBend(buildSkeleton(STANDING).legs.right)).toBeLessThan(15);
  expect(getKneeBend(buildSkeleton(getPoseAt(squat.movement, 0.5)).legs.right)).toBeGreaterThan(85);
});

function changeRightLeg(pose: Pose, change: Partial<Pose['legs']['right']>): Pose {
  return { ...pose, legs: { ...pose.legs, right: { ...pose.legs.right, ...change } } };
}

function changeRightArm(pose: Pose, change: Partial<Pose['arms']['right']>): Pose {
  return { ...pose, arms: { ...pose.arms, right: { ...pose.arms.right, ...change } } };
}

const SQUATTING = getPoseAt(squat.movement, 0.5);

test.each([
  { problem: 'right knee bends backwards', pose: changeRightLeg(SQUATTING, { knee: [-1, 0, 0] }) },
  {
    problem: 'right elbow bends backwards',
    pose: changeRightArm(STANDING, { wrist: [20, 100, 20], elbow: [1, 0, 0] }),
  },
  { problem: 'right knee is bent by', pose: changeRightLeg(SQUATTING, { ankle: [-20, 40, 10] }) },
  { problem: 'right elbow is bent by', pose: changeRightArm(STANDING, { wrist: [2, 135, 20] }) },
  { problem: 'pelvis is', pose: { ...SQUATTING, pelvis: [-23, 5, 0] satisfies Vector } },
])('finds that the $problem', ({ problem, pose }) => {
  expect(findProblems([buildSkeleton(pose)], []).join('\n')).toContain(problem);
});

test('finds a hand that slides or cannot reach its place', () => {
  const moved = changeRightArm(TOP, { wrist: [45, 3.5, 25] });
  const outOfReach = { ...TOP, pelvis: [0, 60, 0] satisfies Vector };

  expect(findProblems([TOP, moved].map(buildSkeleton), push.contacts)).toContain('right hand slides by 5.0 cm');
  expect(findProblems([TOP, outOfReach].map(buildSkeleton), push.contacts).join()).toContain('right hand slides');
});

test('finds hands that do not reach the bar or float above the floor', () => {
  const hanging = getPoseAt(hang.movement, 0);
  const tooLow = { ...hanging, pelvis: [0, 100, 0] satisfies Vector };
  const floating = changeRightArm(TOP, { wrist: [40, 15, 25] });

  expect(findProblems([buildSkeleton(tooLow)], hang.contacts).join()).toContain('right hand is 9.9 cm from its place');
  expect(findProblems([buildSkeleton(floating)], push.contacts).join()).toContain('right hand is 12.3 cm above');
});

test('finds toes under the floor', () => {
  const { legs } = STANDING;
  const tilted = { ...STANDING, legs: { ...legs, right: { ...legs.right, foot: [1, -0.2, 0] satisfies Vector } } };

  expect(findProblems([buildSkeleton(tilted)], squat.contacts).join()).toContain('right toes is');
});

test('finds a limb with a wrong length', () => {
  const skeleton = buildSkeleton(STANDING);
  const { right } = skeleton.legs;
  const stretched = {
    ...skeleton,
    legs: { ...skeleton.legs, right: { ...right, ankle: [0, 0, 16] satisfies Vector } },
  };

  expect(findProblems([stretched], []).join()).toContain('right shin is');
});

test.each(['settling', 'flowing'] as const)('a %s cycle goes through its key poses and has no jump', (easing) => {
  const movement = { ...squat.movement, easing };
  const height = (phase: number) => getPoseAt(movement, phase).pelvis[1];

  expect(height(0)).toBeCloseTo(95);
  expect(height(0.5)).toBeCloseTo(42);
  expect(height(1)).toBeCloseTo(95);
  expect(Math.abs(height(0.999) - height(0.001))).toBeLessThan(0.5);
});

test('the other side is the mirror image on the screen', () => {
  const pose = changeRightArm(STANDING, { wrist: [40, 130, 20] });
  const angle = { turn: 30, rise: 15 };
  const [x, y] = project(buildSkeleton(pose).arms.right.elbow, buildCamera(angle));
  const [mirroredX, mirroredY] = project(
    buildSkeleton(mirrorPose(pose)).arms.left.elbow,
    buildCamera(mirrorAngle(angle)),
  );

  expect(getDistance([-x, y, 0], [mirroredX, mirroredY, 0])).toBeLessThan(0.001);
});
