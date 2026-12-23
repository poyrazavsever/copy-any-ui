/**
 * Flowers cut out from Unsplash 1606952460999, 1773378803695, 1680199188772, 1757635964096,
 * 1677637666633, 1715611918585, 1649892231169 and 1533038590840.
 * `x` and `y` say where the stalk meets the cut-out; `lean` stands a tilted bloom upright.
 */
export const blooms = {
  poppy: { name: "Red poppy", price: 4, w: 440, h: 523, size: 142, x: 0.5, y: 0.5, lean: 0 },
  "butter-ranunculus": {
    name: "Butter ranunculus",
    price: 4,
    w: 440,
    h: 437,
    size: 118,
    x: 0.5,
    y: 0.5,
    lean: 0,
  },
  "orange-tulip": {
    name: "Orange tulip",
    price: 3,
    w: 460,
    h: 398,
    size: 128,
    x: 0.17,
    y: 0.97,
    lean: -34,
  },
  anemone: { name: "White anemone", price: 5, w: 440, h: 436, size: 136, x: 0.5, y: 0.5, lean: 0 },
  ranunculus: {
    name: "Orange ranunculus",
    price: 4,
    w: 440,
    h: 402,
    size: 132,
    x: 0.5,
    y: 0.5,
    lean: 0,
  },
  eucalyptus: {
    name: "Eucalyptus",
    price: 2,
    w: 480,
    h: 812,
    size: 158,
    x: 0.74,
    y: 0.99,
    lean: 4,
  },
  "yellow-tulip": {
    name: "Yellow tulip",
    price: 3,
    w: 420,
    h: 378,
    size: 112,
    x: 0.6,
    y: 0.97,
    lean: 4,
  },
  "red-tulip": { name: "Red tulip", price: 3, w: 300, h: 489, size: 82, x: 0.46, y: 0.98, lean: 0 },
} as const;

export type Bloom = keyof typeof blooms;
export type Stems = { flowers: (Bloom | null)[]; leaves: number };

/** Places in the bunch: angle from upright, stalk length, and how far in front it sits. */
export const PLACES = [
  { a: -5, l: 322, z: 9 },
  { a: 19, l: 306, z: 10 },
  { a: -28, l: 292, z: 11 },
  { a: 40, l: 262, z: 13 },
  { a: 8, l: 214, z: 16 },
  { a: -47, l: 246, z: 14 },
  { a: -19, l: 200, z: 17 },
  { a: 33, l: 172, z: 19 },
  { a: 7, l: 412, z: 5 },
  { a: -49, l: 158, z: 20 },
  { a: 57, l: 200, z: 18 },
  { a: -16, l: 408, z: 6 },
  { a: 29, l: 396, z: 7 },
  { a: -4, l: 118, z: 22 },
  { a: -37, l: 372, z: 8 },
  { a: 49, l: 290, z: 12 },
  { a: -64, l: 226, z: 15 },
  { a: 66, l: 138, z: 21 },
];

export const LEAVES = [
  { a: 47, l: 176, z: 2, flip: true },
  { a: -52, l: 172, z: 2, flip: false },
  { a: 14, l: 262, z: 1, flip: true },
  { a: -22, l: 252, z: 1, flip: false },
  { a: 70, l: 104, z: 3, flip: true },
  { a: -74, l: 100, z: 3, flip: false },
];

export const euros = (n: number) => `€${n}`;
