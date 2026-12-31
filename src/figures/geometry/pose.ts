import { add, scale, type Vector } from './vector';

/** `up` runs along the spine towards the head, `right` points to the figure's right. */
export type TrunkPart = { up: Vector; right: Vector };

export type ArmTarget = {
  wrist: Vector;
  /** Where the elbow points. */
  elbow: Vector;
  /** From the wrist towards the fingers. */
  hand: Vector;
  palm: Vector;
};

export type LegTarget = {
  ankle: Vector;
  /** Where the knee points. */
  knee: Vector;
  /** From the heel towards the toes. */
  foot: Vector;
  /** From the sole towards the ankle. */
  instep: Vector;
};

export type Pose = {
  pelvis: Vector;
  lowerTrunk: TrunkPart;
  upperTrunk: TrunkPart;
  /** `up` runs from the neck to the top of the head. */
  head: { up: Vector; face: Vector };
  arms: { left: ArmTarget; right: ArmTarget };
  legs: { left: LegTarget; right: LegTarget };
};

/** Combines every vector of the poses. Targets are combined, not joints, so planted hands and feet stay in place. */
export function combinePoses(poses: readonly Pose[], weights: readonly number[]): Pose {
  function combine(select: (pose: Pose) => Vector): Vector {
    return poses.reduce<Vector>((sum, pose, index) => add(sum, scale(select(pose), weights[index] ?? 0)), [0, 0, 0]);
  }

  const combineTrunk = (part: 'lowerTrunk' | 'upperTrunk'): TrunkPart => ({
    up: combine((pose) => pose[part].up),
    right: combine((pose) => pose[part].right),
  });

  const combineArm = (side: 'left' | 'right'): ArmTarget => ({
    wrist: combine((pose) => pose.arms[side].wrist),
    elbow: combine((pose) => pose.arms[side].elbow),
    hand: combine((pose) => pose.arms[side].hand),
    palm: combine((pose) => pose.arms[side].palm),
  });

  const combineLeg = (side: 'left' | 'right'): LegTarget => ({
    ankle: combine((pose) => pose.legs[side].ankle),
    knee: combine((pose) => pose.legs[side].knee),
    foot: combine((pose) => pose.legs[side].foot),
    instep: combine((pose) => pose.legs[side].instep),
  });

  return {
    pelvis: combine((pose) => pose.pelvis),
    lowerTrunk: combineTrunk('lowerTrunk'),
    upperTrunk: combineTrunk('upperTrunk'),
    head: { up: combine((pose) => pose.head.up), face: combine((pose) => pose.head.face) },
    arms: { left: combineArm('left'), right: combineArm('right') },
    legs: { left: combineLeg('left'), right: combineLeg('right') },
  };
}

/** The same position done with the other side of the body. */
export function mirrorPose(pose: Pose): Pose {
  return {
    pelvis: mirror(pose.pelvis),
    lowerTrunk: mirrorTrunk(pose.lowerTrunk),
    upperTrunk: mirrorTrunk(pose.upperTrunk),
    head: { up: mirror(pose.head.up), face: mirror(pose.head.face) },
    arms: { left: mirrorArm(pose.arms.right), right: mirrorArm(pose.arms.left) },
    legs: { left: mirrorLeg(pose.legs.right), right: mirrorLeg(pose.legs.left) },
  };
}

export function mirror([x, y, z]: Vector): Vector {
  return [x, y, -z];
}

export function mirrorArm(arm: ArmTarget): ArmTarget {
  return { wrist: mirror(arm.wrist), elbow: mirror(arm.elbow), hand: mirror(arm.hand), palm: mirror(arm.palm) };
}

export function mirrorLeg(leg: LegTarget): LegTarget {
  return { ankle: mirror(leg.ankle), knee: mirror(leg.knee), foot: mirror(leg.foot), instep: mirror(leg.instep) };
}

function mirrorTrunk({ up, right }: TrunkPart): TrunkPart {
  const [x, y, z] = right;

  return { up: mirror(up), right: [-x, -y, z] };
}
