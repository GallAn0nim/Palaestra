import { FOOT, HAND, THICKNESS } from '../geometry/body';
import { type Camera, getDepth, project, type ScreenPoint } from '../geometry/camera';
import type { Arm, Leg, Skeleton } from '../geometry/skeleton';
import { cross, dot, mix, move, normalize, type Vector } from '../geometry/vector';
import type { AreaName, Figure, PartName, View } from '../poses/figure';
import { drawMuscle, findMuscles, type MuscleSurface } from './muscles';
import { drawChain, drawCircle, drawPolygon, drawSolid, getConvexHull, type ScreenCircle } from './shapes';
import {
  buildForearmSurface,
  buildShinSurface,
  buildThighSurface,
  buildTrunkSurface,
  buildUpperArmSurface,
  clamp,
  projectRoundSection,
  projectSection,
  sliceSurface,
  type Surface,
} from './surface';

export type Tone = 'skin' | 'shirt' | 'shorts' | 'shoe' | 'sole' | 'hair' | 'line' | 'light' | 'muscle';

export type DrawnLayer = { name: string; tone: Tone; path: string };

/** Hides the outline of a part where it continues in its neighbour. */
export type DrawnJoint = { path: string; tone: Tone; clippedTo: PartName };

export type DrawnPart = {
  name: PartName;
  /** Parts are drawn from the smallest depth to the largest. */
  depth: number;
  /** 0 is fully lit, 1 is the colour of the background. */
  shade: number;
  outline: string;
  joints: readonly DrawnJoint[];
  /** Together they cover the whole outline. */
  fills: readonly DrawnLayer[];
  /** Drawn on the fills and cut off at the outline. */
  details: readonly DrawnLayer[];
};

/** The list always has the same parts and layers in the same order, so only the paths change during a movement. */
export type FigureDrawing = { shadow: string; parts: readonly DrawnPart[] };

type Side = 'left' | 'right';
type Scene = {
  skeleton: Skeleton;
  camera: Camera;
  areas: readonly AreaName[];
  hands: Figure['hands'];
  trainedSide: Side;
};

const SIDES: readonly Side[] = ['left', 'right'];
const LIMB_SLICES = 10;
const TRUNK_SLICES = 16;
const CLOTH = 0.7;
const JOINT_COVER = 1.8;
const LARGEST_SHADE = 0.45;
/** Share of the depth of the hip or shoulder that decides whether a limb is in front of the trunk. */
const ROOT_DEPTH = 0.55;
const SHIRT_HEM = 9;
const SHORTS_LENGTH = 0.52;
const SLEEVE_LENGTH = 0.42;
const LIGHT = { size: 0.5, left: 0.3, up: 0.42 };
const SHADOW = { radius: 8, points: 10 };

type FigureScene = { skeleton: Skeleton; figure: Figure; view: View; camera: Camera; trainedSide: Side };

export function drawFigure({ skeleton, figure, view, camera, trainedSide }: FigureScene): FigureDrawing {
  const scene = { skeleton, camera, areas: figure.areas, hands: figure.hands, trainedSide };
  const parts = [
    drawTrunk(scene),
    drawHead(scene),
    ...SIDES.flatMap((side) => [
      drawThigh(scene, side),
      drawShin(scene, side),
      drawUpperArm(scene, side),
      drawForearm(scene, side),
    ]),
  ];

  return {
    shadow: drawShadow(skeleton, camera),
    parts: parts.map((part) => ({ ...part, depth: part.depth + (view.closer?.[part.name] ?? 0) })),
  };
}

function drawTrunk({ skeleton, camera, areas, trainedSide }: Scene): DrawnPart {
  const surface = buildTrunkSurface(skeleton);
  const slice = (from: number, to: number) =>
    sliceSurface(surface, TRUNK_SLICES, from, to).map((section) => projectSection(section, camera));
  const body = drawSolid(slice(surface.start, surface.end));
  const neck = drawChain([
    { center: project(move(skeleton.neck, skeleton.upperTrunk.up, -4), camera), radius: 5.6 },
    { center: project(move(skeleton.neck, skeleton.headFrame.up, 4), camera), radius: 4.9 },
    { center: project(skeleton.head, camera), radius: 4.9 },
  ]);
  const light = sliceSurface(surface, 5, 4, 42).map((section) => {
    const { center } = projectRoundSection(section, camera);

    return lightUp({ center, radius: section.halfDepth });
  });

  return {
    name: 'trunk',
    depth: getDepth(mix(skeleton.pelvis, skeleton.chest, 0.6), camera),
    shade: 0,
    outline: body + neck,
    joints: SIDES.flatMap((side) => [
      drawHipJoint(skeleton.legs[side], `${side}Thigh`, camera),
      drawShoulderJoint(skeleton.arms[side], `${side}UpperArm`, camera),
    ]),
    fills: [
      { name: 'neck', tone: 'skin', path: neck },
      { name: 'shirt', tone: 'shirt', path: drawSolid(slice(SHIRT_HEM - 3, surface.end)) },
      { name: 'shorts', tone: 'shorts', path: drawSolid(slice(surface.start, SHIRT_HEM)) },
    ],
    details: [
      { name: 'light', tone: 'light', path: drawChain(light) },
      ...drawMuscles({ areas, trainedSide, camera, surface, kind: 'trunk', sides: ['left', 'right'] }),
    ],
  };
}

function drawHead({ skeleton, camera }: Scene): DrawnPart {
  const { head, headFrame } = skeleton;
  const { up, face } = headFrame;
  const right = cross(up, face);
  const at = (upwards: number, forward: number, aside = 0): Vector =>
    move(move(move(head, up, upwards), face, forward), right, aside);
  const circle = (center: Vector, radius: number): ScreenCircle => ({ center: project(center, camera), radius });

  const skull = [circle(at(3, -0.6), 8.7), circle(at(-1, 0.8), 7.6), circle(at(-6, 2.6), 5)];
  const nose = [circle(at(1, 7), 1.6), circle(at(-1.6, 8.8), 1.4)];
  const hair = [circle(at(7, -1.5), 7.4), circle(at(3.5, -4.5), 7.2), circle(at(-2, -6.2), 5)];
  // The hair grows at the back of the head, so the face hides it when it is turned to the viewer.
  const isFaceVisible = dot(face, camera.towards) > -0.1;
  const visibleFace = [circle(at(-0.4, 3.2), 6.3), circle(at(-6, 2.6), 5)];
  // An eye or an ear is drawn only when its side of the head is turned to the viewer.
  const drawDetail = (center: Vector, facing: Vector, radius: number) =>
    dot(normalize(facing), camera.towards) > 0.2 ? drawCircle(circle(center, radius)) : '';
  const aside = (distance: number) => move([0, 0, 0], right, distance);
  const eyes = [-1, 1].map((side) => drawDetail(at(0.8, 7.2, side * 3), move(face, aside(side * 0.5), 1), 0.95));
  const ears = [-1, 1].map((side) => drawDetail(at(0, -1, side * 7), aside(side), 1.9));

  const outline = drawChain(skull) + drawChain(nose);

  return {
    name: 'head',
    depth: getDepth(head, camera) + THICKNESS.head / 2,
    shade: 0,
    outline,
    joints: [],
    fills: [{ name: 'skin', tone: 'skin', path: outline }],
    details: [
      { name: 'light', tone: 'light', path: drawChain(skull.map(lightUp)) },
      { name: 'hair', tone: 'hair', path: drawChain(hair) },
      { name: 'face', tone: 'skin', path: isFaceVisible ? drawChain(visibleFace) : '' },
      { name: 'ears', tone: 'skin', path: ears.join('') },
      { name: 'eyes', tone: 'line', path: eyes.join('') },
    ],
  };
}

function drawThigh({ skeleton, camera, areas, trainedSide }: Scene, side: Side): DrawnPart {
  const leg = skeleton.legs[side];
  const surface = buildThighSurface(leg);
  const limb = drawLimb(surface, camera);
  const shorts = drawCloth(surface, camera, SHORTS_LENGTH);

  return {
    name: `${side}Thigh`,
    ...placeLimb({ root: leg.hip, start: leg.hip, end: leg.knee, center: skeleton.pelvis, camera }),
    outline: limb.outline + shorts,
    joints: [
      drawHipJoint(leg, 'trunk', camera),
      drawJoint({ center: leg.knee, radius: THICKNESS.knee, tone: 'skin', clippedTo: `${side}Shin` }, camera),
    ],
    fills: [
      { name: 'skin', tone: 'skin', path: drawBareSkin(surface, camera, SHORTS_LENGTH) },
      { name: 'shorts', tone: 'shorts', path: shorts },
    ],
    details: [
      { name: 'light', tone: 'light', path: limb.light },
      ...drawMuscles({ areas, trainedSide, camera, surface, kind: 'thigh', sides: [side] }),
    ],
  };
}

function drawShin({ skeleton, camera, areas, trainedSide }: Scene, side: Side): DrawnPart {
  const leg = skeleton.legs[side];
  const surface = buildShinSurface(leg);
  const limb = drawLimb(surface, camera);
  const { shoe, sole } = drawFoot(leg, camera);
  const outline = limb.outline + shoe;

  return {
    name: `${side}Shin`,
    ...placeLimb({ root: leg.hip, start: leg.knee, end: leg.ankle, center: skeleton.pelvis, camera }),
    outline,
    joints: [drawJoint({ center: leg.knee, radius: THICKNESS.knee, tone: 'skin', clippedTo: `${side}Thigh` }, camera)],
    fills: [{ name: 'skin', tone: 'skin', path: outline }],
    details: [
      { name: 'light', tone: 'light', path: limb.light },
      ...drawMuscles({ areas, trainedSide, camera, surface, kind: 'shin', sides: [side] }),
      { name: 'shoe', tone: 'shoe', path: shoe },
      { name: 'sole', tone: 'sole', path: sole },
    ],
  };
}

function drawUpperArm({ skeleton, camera, areas, trainedSide }: Scene, side: Side): DrawnPart {
  const arm = skeleton.arms[side];
  const surface = buildUpperArmSurface(arm);
  const limb = drawLimb(surface, camera);
  const sleeve = drawCloth(surface, camera, SLEEVE_LENGTH);

  return {
    name: `${side}UpperArm`,
    ...placeLimb({ root: arm.shoulder, start: arm.shoulder, end: arm.elbow, center: skeleton.chest, camera }),
    outline: limb.outline + sleeve,
    joints: [
      drawShoulderJoint(arm, 'trunk', camera),
      drawJoint({ center: arm.elbow, radius: THICKNESS.elbow, tone: 'skin', clippedTo: `${side}Forearm` }, camera),
    ],
    fills: [
      { name: 'skin', tone: 'skin', path: drawBareSkin(surface, camera, SLEEVE_LENGTH) },
      { name: 'sleeve', tone: 'shirt', path: sleeve },
    ],
    details: [
      { name: 'light', tone: 'light', path: limb.light },
      ...drawMuscles({ areas, trainedSide, camera, surface, kind: 'upperArm', sides: [side] }),
    ],
  };
}

function drawForearm({ skeleton, camera, areas, hands, trainedSide }: Scene, side: Side): DrawnPart {
  const arm = skeleton.arms[side];
  const surface = buildForearmSurface(arm);
  const limb = drawLimb(surface, camera);
  const outline = limb.outline + drawHand(arm, side, hands, camera);

  return {
    name: `${side}Forearm`,
    ...placeLimb({ root: arm.shoulder, start: arm.elbow, end: arm.wrist, center: skeleton.chest, camera }),
    outline,
    joints: [
      drawJoint({ center: arm.elbow, radius: THICKNESS.elbow, tone: 'skin', clippedTo: `${side}UpperArm` }, camera),
    ],
    fills: [{ name: 'skin', tone: 'skin', path: outline }],
    details: [
      { name: 'light', tone: 'light', path: limb.light },
      ...drawMuscles({ areas, trainedSide, camera, surface, kind: 'forearm', sides: [side] }),
    ],
  };
}

type MuscleLayers = {
  areas: readonly AreaName[];
  trainedSide: Side;
  camera: Camera;
  surface: Surface;
  kind: MuscleSurface;
  sides: readonly Side[];
};

function drawMuscles({ areas, trainedSide, camera, surface, kind, sides }: MuscleLayers): DrawnLayer[] {
  return sides.flatMap((side) =>
    findMuscles(areas, kind, side === trainedSide).map((muscle, index) => ({
      name: `muscle ${side} ${index}`,
      tone: 'muscle',
      path: drawMuscle(muscle, surface, side, camera),
    })),
  );
}

type Joint = { center: Vector; radius: number; tone: Tone; clippedTo: PartName };

function drawJoint({ center, radius, tone, clippedTo }: Joint, camera: Camera): DrawnJoint {
  return { path: drawCircle({ center: project(center, camera), radius: radius + JOINT_COVER }), tone, clippedTo };
}

function drawHipJoint({ hip }: Leg, clippedTo: PartName, camera: Camera): DrawnJoint {
  return drawJoint({ center: hip, radius: THICKNESS.hip + CLOTH, tone: 'shorts', clippedTo }, camera);
}

function drawShoulderJoint({ shoulder }: Arm, clippedTo: PartName, camera: Camera): DrawnJoint {
  return drawJoint({ center: shoulder, radius: THICKNESS.shoulder + CLOTH, tone: 'shirt', clippedTo }, camera);
}

type LimbPlace = { root: Vector; start: Vector; end: Vector; center: Vector; camera: Camera };

function placeLimb({ root, start, end, center, camera }: LimbPlace): { depth: number; shade: number } {
  const rootDepth = getDepth(root, camera) - getDepth(center, camera);

  return {
    depth: (getDepth(start, camera) + getDepth(end, camera)) / 2 + rootDepth * ROOT_DEPTH,
    shade: LARGEST_SHADE * clamp(-rootDepth / THICKNESS.hip / 2, 0, 1),
  };
}

function drawLimb(surface: Surface, camera: Camera): { outline: string; light: string } {
  const circles = sliceSurface(surface, LIMB_SLICES).map((section) => projectRoundSection(section, camera));

  return { outline: drawChain(circles), light: drawChain(circles.slice(1, -1).map(lightUp)) };
}

function drawCloth(surface: Surface, camera: Camera, length: number): string {
  const sections = sliceSurface(surface, LIMB_SLICES / 2, 0, length);
  const [top] = sections;
  const cap = top === undefined ? '' : drawCircle(projectRoundSection(top, camera, CLOTH));

  return cap + drawSolid(sections.map((section) => projectSection(section, camera, CLOTH)));
}

function drawBareSkin(surface: Surface, camera: Camera, clothLength: number): string {
  const sections = sliceSurface(surface, LIMB_SLICES / 2, clothLength);

  return drawChain(sections.map((section) => projectRoundSection(section, camera)));
}

function lightUp({ center: [x, y], radius }: ScreenCircle): ScreenCircle {
  return { center: [x - radius * LIGHT.left, y - radius * LIGHT.up], radius: radius * LIGHT.size };
}

function drawHand({ wrist, hand, palm }: Arm, side: Side, shape: Figure['hands'], camera: Camera): string {
  const towardsThumb = move([0, 0, 0], cross(hand, palm), side === 'right' ? 1 : -1);
  const at = (forward: number, aside: number, inwards = 0) =>
    project(move(move(move(wrist, hand, forward), towardsThumb, aside), palm, inwards), camera);
  const palmParts = [-1.7, 0, 1.7].map((aside) =>
    drawChain([
      { center: at(0, aside * 0.5), radius: 2.4 },
      { center: at(HAND.knuckles, aside), radius: 1.9 },
    ]),
  );
  const fingers = [-2.7, -0.9, 0.9, 2.7].map((aside) => drawFinger(shape, aside, at));
  const thumbTip = shape === 'grip' ? at(8, 2.6, 5) : at(8.5, 5.6, 0.6);
  const thumb = drawChain([
    { center: at(2, 1.6), radius: 1.6 },
    { center: at(5, 4, shape === 'grip' ? 2.4 : 0.4), radius: 1.4 },
    { center: thumbTip, radius: 1 },
  ]);

  return [...palmParts, ...fingers, thumb].join('');
}

type PlaceOnHand = (forward: number, aside: number, inwards?: number) => ScreenPoint;

function drawFinger(shape: Figure['hands'], aside: number, at: PlaceOnHand): string {
  const length = HAND.fingertips - Math.abs(aside + 0.4) * 0.6;
  const knuckle = { center: at(HAND.knuckles, aside), radius: 1.35 };

  switch (shape) {
    case 'flat':
      return drawChain([knuckle, { center: at(length, aside * 1.25), radius: 0.95 }]);
    case 'relaxed':
      return drawChain([
        knuckle,
        { center: at(HAND.knuckles + 4, aside, 1), radius: 1.2 },
        { center: at(length - 1, aside * 0.9, 3), radius: 0.95 },
      ]);
    case 'grip':
      return drawChain([
        knuckle,
        { center: at(HAND.knuckles + 3, aside, 2.6), radius: 1.35 },
        { center: at(HAND.knuckles + 0.6, aside, 5.6), radius: 1.3 },
        { center: at(HAND.knuckles - 3, aside, 5), radius: 1.1 },
      ]);
  }
}

function drawFoot({ ankle, foot, instep }: Leg, camera: Camera): { shoe: string; sole: string } {
  const aside = cross(instep, foot);
  const at = (forward: number, down: number, sideways = 0): Vector =>
    move(move(move(ankle, foot, forward), instep, -down), aside, sideways);
  const ball = at(FOOT.ballForward, FOOT.ballDown);
  // On tiptoe the toes stay flat on the floor while the rest of the foot is lifted.
  const isOnToes = foot[1] < -0.6 && instep[0] > 0.6;
  const toeLength = FOOT.toesForward - FOOT.ballForward;
  const toes = isOnToes ? move(ball, instep, toeLength) : at(FOOT.toesForward, FOOT.toesDown);
  const soleDirection = isOnToes ? foot : move([0, 0, 0], instep, -1);
  const circle = (center: Vector, radius: number): ScreenCircle => ({ center: project(center, camera), radius });

  const rows = [-1.6, 1.6].map((sideways) => {
    const shift = (point: Vector) => move(point, aside, sideways);

    return {
      shoe:
        drawChain([
          circle(at(-FOOT.heelBack, FOOT.heelDown, sideways * 0.5), THICKNESS.heel),
          circle(at(1, 0.5), 4.3),
          circle(shift(at(6.5, 2.7)), 3.7),
          circle(shift(ball), THICKNESS.ball),
          circle(shift(toes), 2.4),
        ]) +
        drawChain([
          circle(at(-FOOT.heelBack, FOOT.heelDown, sideways * 0.5), THICKNESS.heel),
          circle(shift(ball), THICKNESS.ball),
        ]),
      sole: drawChain([
        circle(move(at(-FOOT.heelBack, FOOT.heelDown, sideways * 0.5), instep, -2.9), 1.3),
        circle(move(shift(ball), instep, -2.5), 1.3),
        circle(move(shift(toes), soleDirection, 2), 1.2),
      ]),
    };
  });

  return { shoe: rows.map(({ shoe }) => shoe).join(''), sole: rows.map(({ sole }) => sole).join('') };
}

function drawShadow({ pelvis, chest, head, arms, legs }: Skeleton, camera: Camera): string {
  const { left, right } = legs;
  const casting = [
    pelvis,
    chest,
    head,
    arms.left.wrist,
    arms.right.wrist,
    ...[left, right].flatMap(({ knee, ankle, foot }) => [knee, ankle, move(ankle, foot, FOOT.ballForward)]),
  ];
  const floorPoints = casting.flatMap(([x, , z]) =>
    Array.from({ length: SHADOW.points }, (_, index) => {
      const angle = (index * 2 * Math.PI) / SHADOW.points;

      return project([x + SHADOW.radius * Math.cos(angle), 0, z + SHADOW.radius * Math.sin(angle)], camera);
    }),
  );

  return drawPolygon(getConvexHull(floorPoints));
}
