import { convex, type Part, type Point } from "./physics";

/* The box: twenty pieces, always the same ones, and what they can become. One unit is one cube. */

export type Shape =
  "cube" | "brick" | "plank" | "beam" | "column" | "arch" | "gable" | "roof" | "wheel" | "ball";
export type Paint = "red" | "yellow" | "blue" | "green" | "maple";
export type Piece = { shape: Shape; paint: Paint };
/** x and y of the centre of mass, and an angle. */
export type Spot = [x: number, y: number, a?: number];
export type Build = "house" | "train" | "gate";

export const box: Piece[] = [
  { shape: "cube", paint: "red" },
  { shape: "cube", paint: "yellow" },
  { shape: "cube", paint: "blue" },
  { shape: "cube", paint: "maple" },
  { shape: "brick", paint: "maple" },
  { shape: "brick", paint: "yellow" },
  { shape: "plank", paint: "blue" },
  { shape: "plank", paint: "maple" },
  { shape: "beam", paint: "green" },
  { shape: "column", paint: "yellow" },
  { shape: "column", paint: "maple" },
  { shape: "arch", paint: "green" },
  { shape: "gable", paint: "green" },
  { shape: "gable", paint: "yellow" },
  { shape: "roof", paint: "red" },
  { shape: "wheel", paint: "blue" },
  { shape: "wheel", paint: "red" },
  { shape: "wheel", paint: "maple" },
  { shape: "wheel", paint: "yellow" },
  { shape: "ball", paint: "red" },
];

const half = (w: number, h: number): Point[] => [
  [-w / 2, -h / 2],
  [w / 2, -h / 2],
  [w / 2, h / 2],
  [-w / 2, h / 2],
];
/** A triangle around its centre of mass. */
const wedge = (w: number, h: number): Point[] => [
  [-w / 2, -h / 3],
  [w / 2, -h / 3],
  [0, (2 * h) / 3],
];

/* The arch is 3 wide and 2 high. Its door is a half circle on short legs; RISE is the height of
   the centre of mass, which is the origin. */
const DOOR = 0.8;
const LEG = 0.6;
const HIGH = 2;
const RISE = 1.18;
const curve = (n: number) =>
  Array.from({ length: n + 1 }, (_, i): Point => {
    const t = Math.PI - (Math.PI * i) / n;
    return [Math.cos(t) * DOOR, Math.sin(t) * DOOR + LEG - RISE];
  });

/** Outlines, counter-clockwise, for drawing. Round things have none. */
export const outline: Partial<Record<Shape, Point[]>> = {
  cube: half(1, 1),
  brick: half(2, 1),
  plank: half(4, 0.5),
  beam: half(6, 0.5),
  column: half(0.8, 2),
  arch: [
    [-1.5, -RISE],
    [-DOOR, -RISE],
    ...curve(28),
    [DOOR, -RISE],
    [1.5, -RISE],
    [1.5, HIGH - RISE],
    [-1.5, HIGH - RISE],
  ],
  gable: wedge(2, 1.1),
  roof: wedge(5, 1.9),
};

export const radius: Partial<Record<Shape, number>> = { wheel: 0.5, ball: 0.6 };

export function partsOf(shape: Shape): Part[] {
  const r = radius[shape];
  if (r) return [{ r }];
  if (shape !== "arch") return [convex(outline[shape] as Point[])];
  const top = HIGH - RISE;
  const c = curve(8);
  const between = c.slice(0, -1).map((p, i): Part => {
    const q = c[i + 1];
    return convex([p, q, [q[0], top], [p[0], top]]);
  });
  return [
    convex([
      [-1.5, -RISE],
      [-DOOR, -RISE],
      [-DOOR, top],
      [-1.5, top],
    ]),
    ...between,
    convex([
      [DOOR, -RISE],
      [1.5, -RISE],
      [1.5, top],
      [DOOR, top],
    ]),
  ];
}

const gable = 1.1 / 3;
const roof = 1.9 / 3;

/* In the order of the box. Every piece is used every time: that is the rule of the game. */
export const builds: Record<Build, Spot[]> = {
  house: [
    [-2.5, 0.5],
    [2.5, 0.5],
    [-2.5, 1.5],
    [2.5, 1.5],
    [-1.5, 3.5],
    [1.5, 3.5],
    [0, 2.75],
    [0, 4.25],
    [0, 2.25],
    [-4.25, 1],
    [4.25, 1],
    [0, RISE],
    [-4.25, 2 + gable],
    [4.25, 2 + gable],
    [0, 4.5 + roof],
    [-5.5, 0.5],
    [0, 3.49],
    [5.3, 0.5],
    [6.35, 0.5],
    [0, 0.6],
  ],
  train: [
    [-2.6, 2],
    [-5.3, 3],
    [-2.6, 3],
    [-3.6, 2],
    [5.6, 0.5],
    [-5.1, 2],
    [-4.1, 1.25],
    [1.5, 1.25],
    [1.5, 3.75],
    [5.15, 2],
    [6.05, 2],
    [1.5, 1.5 + RISE],
    [-2.6, 3.5 + gable],
    [5.6, 3 + gable],
    [1.5, 4 + roof],
    [-5.2, 0.5],
    [-3, 0.5],
    [0.4, 0.5],
    [2.6, 0.5],
    [1.5, 2.1],
  ],
  gate: [
    [-3.92, 1.5],
    [3.92, 1.5],
    [-3.92, 2.5],
    [3.92, 2.5],
    [-4.4, 0.5],
    [4.4, 0.5],
    [0, 0.25],
    [0, 0.75],
    [0, 2.25],
    [-2.6, 1],
    [2.6, 1],
    [0, 2.5 + RISE],
    [-3.92, 3 + gable],
    [3.92, 3 + gable],
    [0, 4.5 + roof],
    [-4.93, 1.5],
    [-5.95, 0.5],
    [4.93, 1.5],
    [5.95, 0.5],
    [0, 3.1],
  ],
};
