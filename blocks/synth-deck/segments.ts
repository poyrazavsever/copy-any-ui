/** Fourteen strokes make every letter. The bits follow the usual order of segment chips. */
const LETTERS: Record<string, number> = {
  "0": 0x003f,
  "1": 0x0406,
  "2": 0x00db,
  "3": 0x008f,
  "4": 0x00e6,
  "5": 0x00ed,
  "6": 0x00fd,
  "7": 0x0007,
  "8": 0x00ff,
  "9": 0x00ef,
  A: 0x00f7,
  B: 0x128f,
  C: 0x0039,
  D: 0x120f,
  E: 0x00f9,
  F: 0x0071,
  G: 0x00bd,
  H: 0x00f6,
  I: 0x1209,
  J: 0x001e,
  K: 0x2470,
  L: 0x0038,
  M: 0x0536,
  N: 0x2136,
  O: 0x003f,
  P: 0x00f3,
  Q: 0x203f,
  R: 0x20f3,
  S: 0x00ed,
  T: 0x1201,
  U: 0x003e,
  V: 0x0c30,
  W: 0x2836,
  X: 0x2d00,
  Y: 0x1500,
  Z: 0x0c09,
  "-": 0x00c0,
  "+": 0x12c0,
};

export const bits = (c: string) => LETTERS[c.toUpperCase()] ?? 0;

type Line = [number, number, number, number];

const W = 34;
const H = 60;
const M = H / 2;
const C = W / 2;

const LINES: Line[] = [
  [0, 0, W, 0],
  [W, 0, W, M],
  [W, M, W, H],
  [0, H, W, H],
  [0, M, 0, H],
  [0, 0, 0, M],
  [0, M, C, M],
  [C, M, W, M],
  [0, 0, C, M],
  [C, 0, C, M],
  [W, 0, C, M],
  [C, M, 0, H],
  [C, M, C, H],
  [C, M, W, H],
];

/** A stroke with pointed ends, a hair shorter than the line it lies on. */
function stroke([x1, y1, x2, y2]: Line, i: number) {
  const long = Math.hypot(x2 - x1, y2 - y1);
  const slanted = x1 !== x2 && y1 !== y2;
  const ux = (x2 - x1) / long;
  const uy = (y2 - y1) / long;
  const gap = slanted ? 6.4 : i === 9 || i === 12 ? 4 : 0.9;
  const t = slanted ? 1.9 : 2.7;
  const at = (along: number, side: number) =>
    `${(x1 + ux * along - uy * side).toFixed(2)} ${(y1 + uy * along + ux * side).toFixed(2)}`;
  return `M${at(gap, 0)}L${at(gap + t, t)}L${at(long - gap - t, t)}L${at(long - gap, 0)}L${at(long - gap - t, -t)}L${at(gap + t, -t)}Z`;
}

export const STROKES = LINES.map(stroke);
