import type { Vector } from '../geometry/vector';
import type { EquipmentName } from './figure';

/** A block with edges along the axes, described by two opposite corners. */
export type Block = { from: Vector; to: Vector };

/** The hands of the row hold the posts, so the poses use the same place. */
export const DOOR_POST = { x: 50, z: 38 };
export const BAR_HEIGHT = 216;
export const WALL_X = -34;

export const EQUIPMENT: Record<EquipmentName, readonly Block[]> = {
  doorFrame: [
    { from: [DOOR_POST.x, 0, DOOR_POST.z], to: [DOOR_POST.x + 10, 206, DOOR_POST.z + 8] },
    { from: [DOOR_POST.x, 0, -DOOR_POST.z - 8], to: [DOOR_POST.x + 10, 206, -DOOR_POST.z] },
    { from: [DOOR_POST.x, 198, -DOOR_POST.z], to: [DOOR_POST.x + 10, 206, DOOR_POST.z] },
  ],
  bar: [{ from: [-1.6, BAR_HEIGHT - 1.6, -75], to: [1.6, BAR_HEIGHT + 1.6, 75] }],
  wall: [{ from: [WALL_X - 8, 0, -60], to: [WALL_X, 190, 60] }],
};
