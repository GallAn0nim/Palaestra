import { BODY, HAND, LARGEST_BEND, THICKNESS } from './body';
import { getFootPoints } from './foot';
import { type Arm, type Leg, type Skeleton, type TrunkFrame } from './skeleton';
import {
  add,
  dot,
  getAngle,
  getDistance,
  getLength,
  move,
  normalize,
  scale,
  squareTo,
  subtract,
  type Vector,
} from './vector';

type LimbSide = 'left' | 'right';

/** A part of the body that rests on something and must not move. */
export type Contact = { part: 'hand' | 'foot' | 'knee'; side: LimbSide; on: 'floor' | 'equipment' };

const SIDES: readonly LimbSide[] = ['left', 'right'];
const LENGTH_TOLERANCE = 0.01;
const CONTACT_TOLERANCE = 0.5;
const FLOOR_TOLERANCE = 0.5;
/** A part that rests on the floor may be this far above it: the wrist of a flat hand is 0.8 cm up. */
const FLOOR_GAP = 1.5;
/** A joint this close to the straight line is straight, so it has no direction to judge. */
const STRAIGHT_OFFSET = 1.5;
/** Share of the elbow's direction that may point to the wrong side: forearms and upper arms also turn. */
const ELBOW_TURN = 0.3;

/** Describes everything a human body could not do in these moments of one movement. */
export function findProblems(moments: readonly Skeleton[], contacts: readonly Contact[]): string[] {
  const problems = moments.flatMap((skeleton, index) =>
    [
      ...findWrongLengths(skeleton),
      ...findWrongJoints(skeleton),
      ...findPartsUnderFloor(skeleton, areFeetPlanted(contacts)),
      ...findMissedContacts(skeleton, contacts),
    ].map((problem) => `moment ${index}: ${problem}`),
  );

  return [...problems, ...findSliding(moments, contacts)];
}

export function getElbowBend({ shoulder, elbow, wrist }: Arm): number {
  return getAngle(subtract(elbow, shoulder), subtract(wrist, elbow));
}

export function getKneeBend({ hip, knee, ankle }: Leg): number {
  return getAngle(subtract(knee, hip), subtract(ankle, knee));
}

export function measureLengths(skeleton: Skeleton): Record<string, { measured: number; expected: number }> {
  const { pelvis, waist, chest, neck, head, arms, legs } = skeleton;
  const lengths: Record<string, { measured: number; expected: number }> = {
    lowerTrunk: { measured: getDistance(pelvis, waist), expected: BODY.pelvisToWaist },
    middleTrunk: { measured: getDistance(waist, chest), expected: BODY.waistToChest },
    upperTrunk: { measured: getDistance(chest, neck), expected: BODY.chestToNeck },
    neck: { measured: getDistance(neck, head), expected: BODY.neckToHead },
    shoulders: {
      measured: getDistance(arms.left.shoulder, arms.right.shoulder),
      expected: 2 * BODY.shoulderHalfWidth,
    },
    hips: { measured: getDistance(legs.left.hip, legs.right.hip), expected: 2 * BODY.hipHalfWidth },
  };

  for (const side of SIDES) {
    const { shoulder, elbow, wrist } = arms[side];
    const { hip, knee, ankle } = legs[side];
    lengths[`${side} upper arm`] = { measured: getDistance(shoulder, elbow), expected: BODY.upperArm };
    lengths[`${side} forearm`] = { measured: getDistance(elbow, wrist), expected: BODY.forearm };
    lengths[`${side} thigh`] = { measured: getDistance(hip, knee), expected: BODY.thigh };
    lengths[`${side} shin`] = { measured: getDistance(knee, ankle), expected: BODY.shin };
  }

  return lengths;
}

function findWrongLengths(skeleton: Skeleton): string[] {
  return Object.entries(measureLengths(skeleton))
    .filter(([, { measured, expected }]) => Math.abs(measured / expected - 1) > LENGTH_TOLERANCE)
    .map(([name, { measured, expected }]) => `${name} is ${measured.toFixed(1)} cm instead of ${expected} cm`);
}

function findWrongJoints({ arms, legs, upperTrunk }: Skeleton): string[] {
  return SIDES.flatMap((side) => {
    const problems: string[] = [];
    const elbowBend = getElbowBend(arms[side]);
    const kneeBend = getKneeBend(legs[side]);

    if (elbowBend > LARGEST_BEND) {
      problems.push(`${side} elbow is bent by ${elbowBend.toFixed(0)}°`);
    }

    if (kneeBend > LARGEST_BEND) {
      problems.push(`${side} knee is bent by ${kneeBend.toFixed(0)}°`);
    }

    if (isElbowBackwards(arms[side], upperTrunk, side)) {
      problems.push(`${side} elbow bends backwards`);
    }

    if (isKneeBackwards(legs[side])) {
      problems.push(`${side} knee bends backwards`);
    }

    return problems;
  });
}

/** The toes and the instep are on the front of the leg, and a bent knee points to the front too. */
function isKneeBackwards({ hip, knee, ankle, foot, instep }: Leg): boolean {
  const front = squareTo(normalize(subtract(ankle, knee)), add(foot, instep));

  return dot(getOffsetFromLine({ joint: knee, start: hip, end: ankle }), front) < -STRAIGHT_OFFSET;
}

/**
 * The elbow of a hanging arm points to the back. Raising the arm to the front turns that direction with it:
 * down when the arm points forward, to the front when it points up. Turning the arm lets the elbow point outwards too.
 */
function isElbowBackwards({ shoulder, elbow, wrist }: Arm, { up, right, front }: TrunkFrame, side: LimbSide): boolean {
  const upperArm = subtract(elbow, shoulder);
  const forward = dot(upperArm, front);
  const down = -dot(upperArm, up);
  const back = normalize(add(scale(front, -down), scale(up, -forward)));
  const outwards = scale(right, side === 'right' ? 1 : -1);
  const offset = getOffsetFromLine({ joint: elbow, start: shoulder, end: wrist });
  const direction = normalize(offset);

  return (
    getLength(offset) > STRAIGHT_OFFSET && dot(direction, back) < -ELBOW_TURN && dot(direction, outwards) < ELBOW_TURN
  );
}

/** Where the joint is, seen from the nearest point of the straight line between the ends of its limb. */
function getOffsetFromLine({ joint, start, end }: { joint: Vector; start: Vector; end: Vector }): Vector {
  const line = normalize(subtract(end, start));
  const fromStart = subtract(joint, start);

  return move(fromStart, line, -dot(fromStart, line));
}

export function areFeetPlanted(contacts: readonly Contact[]): boolean {
  return contacts.some(({ part }) => part === 'foot');
}

function findPartsUnderFloor(skeleton: Skeleton, hasPlantedFeet: boolean): string[] {
  return getOuterPoints(skeleton, hasPlantedFeet)
    .filter(({ point, radius }) => point[1] - radius < -FLOOR_TOLERANCE)
    .map(({ name, point, radius }) => `${name} is ${(radius - point[1]).toFixed(1)} cm under the floor`);
}

export function getOuterPoints({ pelvis, waist, chest, head, arms, legs }: Skeleton, hasPlantedFeet: boolean) {
  const points: { name: string; point: Vector; radius: number }[] = [
    { name: 'pelvis', point: pelvis, radius: THICKNESS.hip },
    { name: 'waist', point: waist, radius: THICKNESS.waist },
    { name: 'chest', point: chest, radius: THICKNESS.chest },
    { name: 'head', point: head, radius: THICKNESS.head },
  ];

  for (const side of SIDES) {
    const arm = arms[side];
    const leg = legs[side];
    const { heel, ball, toes } = getFootPoints(leg, hasPlantedFeet);
    points.push(
      { name: `${side} shoulder`, point: arm.shoulder, radius: THICKNESS.shoulder },
      { name: `${side} elbow`, point: arm.elbow, radius: THICKNESS.elbow },
      { name: `${side} wrist`, point: arm.wrist, radius: THICKNESS.wrist },
      { name: `${side} fingers`, point: move(arm.wrist, arm.hand, HAND.fingertips), radius: THICKNESS.fingertips },
      { name: `${side} knee`, point: leg.knee, radius: THICKNESS.knee },
      { name: `${side} ankle`, point: leg.ankle, radius: THICKNESS.ankle },
      { name: `${side} heel`, point: heel, radius: THICKNESS.heel },
      { name: `${side} ball of the foot`, point: ball, radius: THICKNESS.ball },
      { name: `${side} toes`, point: toes, radius: THICKNESS.toes },
    );
  }

  return points;
}

function findMissedContacts(skeleton: Skeleton, contacts: readonly Contact[]): string[] {
  return contacts.flatMap(({ part, side, on }) => {
    const { missedBy } = part === 'hand' ? skeleton.arms[side] : skeleton.legs[side];

    if (missedBy > CONTACT_TOLERANCE) {
      return [`${side} ${part} is ${missedBy.toFixed(1)} cm from its place`];
    }

    const gap = getHeightAboveFloor(skeleton, part, side);

    return on === 'floor' && gap > FLOOR_GAP ? [`${side} ${part} is ${gap.toFixed(1)} cm above the floor`] : [];
  });
}

function getHeightAboveFloor({ arms, legs }: Skeleton, part: Contact['part'], side: LimbSide): number {
  switch (part) {
    case 'hand':
      return arms[side].wrist[1] - THICKNESS.wrist;
    case 'foot':
      return getFootPoints(legs[side], true).ball[1] - THICKNESS.ball;
    case 'knee':
      return legs[side].knee[1] - THICKNESS.knee;
  }
}

function findSliding(moments: readonly Skeleton[], contacts: readonly Contact[]): string[] {
  const [first] = moments;

  if (first === undefined) {
    return [];
  }

  return contacts.flatMap((contact) => {
    const start = getContactPoint(first, contact);
    const farthest = Math.max(...moments.map((moment) => getDistance(start, getContactPoint(moment, contact))));

    return farthest > CONTACT_TOLERANCE ? [`${contact.side} ${contact.part} slides by ${farthest.toFixed(1)} cm`] : [];
  });
}

function getContactPoint({ arms, legs }: Skeleton, { part, side }: Contact): Vector {
  switch (part) {
    case 'hand':
      return move(arms[side].wrist, arms[side].hand, HAND.knuckles);
    case 'foot':
      return getFootPoints(legs[side], true).ball;
    case 'knee':
      return legs[side].knee;
  }
}
