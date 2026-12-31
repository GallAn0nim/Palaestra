import type { ViewAngle } from '../geometry/camera';
import type { Contact } from '../geometry/checks';
import type { Movement } from '../geometry/movement';

export type ViewName = 'side' | 'front' | 'threeQuarterFront' | 'threeQuarterBack' | 'threeQuarterAbove' | 'above';

export type AreaName =
  | 'chest'
  | 'triceps'
  | 'frontShoulders'
  | 'back'
  | 'upperBack'
  | 'spine'
  | 'biceps'
  | 'backShoulders'
  | 'backShoulder'
  | 'shoulders'
  | 'forearms'
  | 'abdomen'
  | 'buttocks'
  | 'buttock'
  | 'outerHip'
  | 'frontHip'
  | 'thighs'
  | 'frontThighs'
  | 'frontThigh'
  | 'backThighs'
  | 'innerThighs'
  | 'calves'
  | 'ankles';

export type PartName =
  | 'trunk'
  | 'head'
  | 'leftUpperArm'
  | 'rightUpperArm'
  | 'leftForearm'
  | 'rightForearm'
  | 'leftThigh'
  | 'rightThigh'
  | 'leftShin'
  | 'rightShin';

export type EquipmentName = 'doorFrame' | 'bar' | 'wall';

export type View = {
  name: ViewName;
  angle: ViewAngle;
  /** Centimetres that bring a part closer to the viewer, where the depth of whole limbs gives the wrong order. */
  closer?: Partial<Record<PartName, number>>;
};

/** Two-sided exercises are posed for the right side. */
export type Figure = {
  movement: Movement;
  contacts: readonly Contact[];
  /** Phase of the most characteristic position. */
  mainMoment: number;
  hands: 'flat' | 'grip' | 'relaxed';
  views: readonly [View, View];
  areas: readonly AreaName[];
  equipment?: EquipmentName;
};

export function isHold({ movement }: Figure): boolean {
  return movement.keyPoses.length === 1;
}
