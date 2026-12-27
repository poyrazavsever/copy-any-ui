/** The wall. Units: the wall is 1600 wide and 860 high, y grows down to the mats. */

export type Colour = "lime" | "blue" | "melon" | "violet";

export const ROW: Record<Colour, number> = { lime: 0, blue: 1, melon: 2, violet: 3 };

/** Columns of holds.webp, with how far the top edge is from the middle (1 = the whole tile). */
export const SHAPES = {
  jug: { column: 0, top: 0.24 },
  bucket: { column: 1, top: 0.21 },
  crimp: { column: 2, top: 0.11 },
  sloper: { column: 3, top: 0.33 },
  pinch: { column: 4, top: 0.3 },
  pocket: { column: 5, top: 0.27 },
  banana: { column: 6, top: 0.18 },
  chip: { column: 7, top: 0.12 },
  twins: { column: 8, top: 0.22 },
  ripple: { column: 9, top: 0.3 },
} as const;

export type Shape = keyof typeof SHAPES;

/** x, y, shape, size, tilt in degrees */
export type Hold = readonly [number, number, Shape, number, number];

/** Which hold each limb is on: left hand, right hand, left foot, right foot. */
export type Grip = [number, number, number, number];

export type Route = {
  colour: Colour;
  name: string;
  grade: string;
  setter: string;
  note: string;
  start: Grip;
  top: number;
  holds: readonly Hold[];
};

export const WALL = { width: 1600, height: 860 };

export const routes: readonly Route[] = [
  {
    colour: "lime",
    name: "Slow Sunday",
    grade: "4",
    setter: "Ines",
    note: "Big handles, all the way across. Look at your feet, not at the top.",
    start: [2, 3, 0, 1],
    top: 15,
    holds: [
      [196, 798, "chip", 130, 0],
      [318, 778, "twins", 114, 8],
      [214, 596, "jug", 128, -4],
      [330, 568, "bucket", 136, 5],
      [432, 768, "ripple", 108, 0],
      [452, 534, "jug", 124, 6],
      [548, 742, "twins", 118, -6],
      [574, 502, "bucket", 134, -5],
      [664, 700, "jug", 112, 0],
      [694, 456, "jug", 128, -8],
      [766, 654, "ripple", 114, 6],
      [798, 384, "bucket", 134, 6],
      [848, 548, "twins", 112, 0],
      [846, 282, "jug", 130, -4],
      [900, 484, "chip", 100, 0],
      [880, 176, "bucket", 142, 0],
    ],
  },
  {
    colour: "blue",
    name: "Bus Stop",
    grade: "6A",
    setter: "Marek",
    note: "Two good holds, then one you have to believe in.",
    start: [2, 3, 0, 1],
    top: 11,
    holds: [
      [912, 796, "chip", 120, -6],
      [1040, 786, "chip", 128, 4],
      [936, 622, "pinch", 132, 10],
      [1052, 594, "jug", 124, 0],
      [986, 708, "twins", 100, 0],
      [1096, 688, "chip", 118, -8],
      [966, 486, "pocket", 126, -5],
      [1092, 468, "ripple", 124, 8],
      [1012, 372, "jug", 120, 5],
      [1112, 316, "banana", 128, -12],
      [1006, 252, "pocket", 118, 6],
      [1082, 150, "bucket", 142, -3],
    ],
  },
  {
    colour: "melon",
    name: "Wet Paint",
    grade: "6C",
    setter: "Ines",
    note: "Nothing to hold, so push. Your shoes do the work here.",
    start: [2, 3, 0, 1],
    top: 11,
    holds: [
      [1176, 800, "chip", 118, 6],
      [1306, 782, "chip", 122, -4],
      [1190, 612, "sloper", 122, 0],
      [1306, 578, "crimp", 126, 6],
      [1240, 700, "chip", 112, 0],
      [1346, 676, "crimp", 104, -8],
      [1206, 480, "ripple", 126, -8],
      [1334, 478, "sloper", 118, 0],
      [1224, 350, "crimp", 130, -6],
      [1322, 284, "sloper", 126, 0],
      [1266, 432, "chip", 92, 0],
      [1240, 178, "sloper", 146, 0],
    ],
  },
  {
    colour: "violet",
    name: "Cold Spoon",
    grade: "7B",
    setter: "Tove",
    note: "Small, far apart and set by someone in a mood.",
    start: [2, 3, 0, 1],
    top: 11,
    holds: [
      [1424, 804, "chip", 104, 0],
      [1546, 790, "chip", 108, 8],
      [1438, 606, "crimp", 116, -5],
      [1548, 572, "pinch", 122, -8],
      [1482, 706, "chip", 98, 0],
      [1430, 462, "pinch", 124, 12],
      [1536, 428, "crimp", 118, 8],
      [1454, 330, "crimp", 122, -4],
      [1540, 266, "pinch", 118, 6],
      [1486, 536, "chip", 98, 0],
      [1502, 376, "chip", 96, 6],
      [1448, 160, "banana", 142, 0],
    ],
  },
];

export const byColour = (colour: Colour) =>
  routes.find((route) => route.colour === colour) as Route;

/** Where the fingers or the toes of a limb go on a hold. */
export function gripPoint(hold: Hold, limb: number) {
  const top = SHAPES[hold[2]].top * hold[3];
  const side = limb % 2 ? 1 : -1;
  return limb < 2
    ? { x: hold[0] + side * hold[3] * 0.06, y: hold[1] - top * 0.55 }
    : { x: hold[0] + side * hold[3] * 0.04, y: hold[1] - top * 0.92 };
}
