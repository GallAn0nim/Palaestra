import { type Camera, project } from '../geometry/camera';
import { mirror } from '../geometry/pose';
import type { Vector } from '../geometry/vector';
import { type Block, EQUIPMENT } from '../poses/equipment';
import type { EquipmentName } from '../poses/figure';
import { drawPolygon, getConvexHull } from './shapes';

export type DrawnBlock = { name: string; outline: string; top: string };

export function drawEquipment(name: EquipmentName, side: 'left' | 'right', camera: Camera): DrawnBlock[] {
  return EQUIPMENT[name].map((block, index) => drawBlock({ name: `${name} ${index}`, block, side, camera }));
}

type PlacedBlock = { name: string; block: Block; side: 'left' | 'right'; camera: Camera };

function drawBlock({ name, block: { from, to }, side, camera }: PlacedBlock): DrawnBlock {
  const place = (corner: Vector) => project(side === 'right' ? corner : mirror(corner), camera);
  const getLevel = (height: number): Vector[] => [
    [from[0], height, from[2]],
    [to[0], height, from[2]],
    [to[0], height, to[2]],
    [from[0], height, to[2]],
  ];
  const top = getLevel(to[1]).map(place);

  return {
    name,
    outline: drawPolygon(getConvexHull([...getLevel(from[1]).map(place), ...top])),
    top: drawPolygon(top),
  };
}
