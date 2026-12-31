/** Lengths of a body 175 cm tall, in centimetres. */
export const BODY = {
  pelvisToWaist: 17,
  waistToChest: 17,
  chestToNeck: 15,
  neckToHead: 16,
  hipBelowPelvis: 3,
  hipHalfWidth: 9,
  shoulderAboveChest: 10,
  shoulderHalfWidth: 17.5,
  upperArm: 29,
  forearm: 25,
  thigh: 43,
  shin: 42,
} as const;

/** How far the skin is from the middle of the bone at each end. */
export const THICKNESS = {
  chest: 9,
  waist: 8,
  hip: 9.4,
  knee: 5.9,
  ankle: 3.6,
  heel: 3.6,
  ball: 3,
  toes: 2.4,
  shoulder: 6.6,
  elbow: 4.1,
  wrist: 2.7,
  fingertips: 0.8,
  head: 8.6,
} as const;

/** From the ankle to the parts of the foot that rest on the floor. */
export const FOOT = { heelBack: 4.5, heelDown: 4.2, ballForward: 12, ballDown: 4.8, toesForward: 17, toesDown: 5.4 };

/** From the wrist to the knuckles and to the tips of the fingers. */
export const HAND = { knuckles: 8, fingertips: 16 };

/** Degrees between a straight and a fully bent elbow or knee. */
export const LARGEST_BEND = 155;
