/*
 * The seabed. The coast is one long bay whose line also carries the name of the yard; the depth
 * grows away from it, with two sandbanks, a rock for the lighthouse and some roughness on top.
 * Depths are metres under chart datum: what is negative falls dry at some state of the tide.
 */

export type Coast = { left: number; top: number; scale: number; rise: number };
export type Spot = { x: number; y: number };
export type Sea = {
  width: number;
  height: number;
  light: Spot;
  /** The middle of Cuckoo Sands. */
  bank: Spot;
  /** Where the boat waits. */
  berth: Spot;
  depth: (x: number, y: number) => number;
};

/** The names are drawn on a sheet 1440 wide; the line sinks to `rise` at the left and ends at 0. */
export const SHEET = 1440;
export const lineAt = (x: number, rise: number) =>
  rise - rise * (Math.max(0, x) / SHEET) ** 4 + Math.sin(x / 190 + 0.9) * 7;

/** The ground is dry for good above this. */
export const SHORE = -6;

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function noise(x: number, y: number) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [f, g] = [x - i, y - j];
  const [u, v] = [f * f * (3 - 2 * f), g * g * (3 - 2 * g)];
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u;
  const low = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return (top * (1 - v) + low * v) * 2 - 1;
}

/** A long hill on the seabed: middle, half length and width, turn, and how high it lifts. */
const hill =
  (cx: number, cy: number, long: number, wide: number, turn: number, lift: number) =>
  (x: number, y: number) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const [dx, dy] = [x - cx, y - cy];
    const [a, b] = [(dx * c + dy * s) / long, (dy * c - dx * s) / wide];
    return lift * Math.exp(-(a * a + b * b));
  };

/** `low` is where the open sea ends: the words at the bottom begin there on narrow pages. */
export function makeSea(width: number, height: number, low: number, coast: Coast): Sea {
  const line = (x: number) =>
    coast.top + lineAt((x - coast.left) / coast.scale, coast.rise) * coast.scale;
  const small = width < 700;
  const tall = width <= 1180;
  const room = height - line(width * 0.5);
  const light = tall
    ? { x: width - (small ? 82 : 156), y: low - (small ? 76 : 116) }
    : { x: width * 0.835, y: Math.max(line(width * 0.835) + 190, height - 270) };
  const size = small ? 0.55 : Math.min(1.25, Math.max(0.72, width / 1440));
  const bank = tall
    ? { x: width * (small ? 0.29 : 0.36), y: low - (small ? 82 : 128) }
    : { x: width * 0.5, y: line(width * 0.5) + room * 0.5 };
  const spread = small ? 90 : 118 * Math.max(0.8, size);
  const floor = (x: number, y: number) => {
    const lean = (line(x + 4) - line(x - 4)) / 8;
    const rough = noise(x / 46, y / 46) * 9 + noise(x / 17, y / 17) * 3;
    const off = (y - line(x) - 24 * Math.min(1, coast.scale + 0.2)) / Math.hypot(1, lean) + rough;
    if (off < 0) return SHORE - 0.4 + off * 0.06;
    const wavy = Math.min(1, off / 90) * noise(x / 150 + 9, y / 110) * 1.7;
    return SHORE - 0.4 + 15.5 * (1 - Math.exp(-off / spread)) + wavy;
  };
  /** A bank whose top stands so many metres over chart datum. */
  const sands = (at: Spot, long: number, wide: number, turn: number, top: number) =>
    hill(at.x, at.y, long, wide, turn, floor(at.x, at.y) + top);
  const second = tall
    ? { x: width * 0.72, y: height - (small ? 40 : 60) }
    : { x: width * 0.655, y: height - 118 };
  const hills = [
    hill(light.x + 4, light.y + 4, 34 * size, 24 * size, 0.5, 17),
    small ? sands(bank, 84, 24, -0.25, 3.2) : sands(bank, 170 * size, 34 * size, -0.16, 3.4),
    small ? sands(second, 46, 14, 0.1, 1.5) : sands(second, 84 * size, 20 * size, 0.14, 1.7),
  ];

  return {
    width,
    height,
    light,
    bank,
    berth: tall
      ? { x: width * (small ? 0.53 : 0.58), y: low - (small ? 26 : 44) }
      : { x: width * 0.72, y: height - 176 },
    depth: (x, y) => hills.reduce((depth, h) => depth - h(x, y), floor(x, y)),
  };
}

/** The depth on a grid that reaches one step over every side, so all lines close. */
export function survey(sea: Sea, step: number) {
  const cols = Math.ceil(sea.width / step) + 5;
  const rows = Math.ceil(sea.height / step) + 5;
  const grid = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      grid[j * cols + i] =
        i && j && i < cols - 1 && j < rows - 1
          ? sea.depth((i - 2) * step, (j - 2) * step)
          : Number.NEGATIVE_INFINITY;
  return { grid, cols, rows, step };
}
type Survey = ReturnType<typeof survey>;

/**
 * Walks every line where the depth equals `at` and hands it over as closed rings of x, y pairs.
 * Everything deeper lies inside the rings (even-odd).
 */
export function contour({ grid, cols, rows, step }: Survey, at: number) {
  // Every crossed grid edge has a number: even for one going right, odd for one going down.
  const next = new Map<number, number>();
  const link = (from: number, to: number) => next.set(from, to);
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const k = j * cols + i;
      const [a, b, c, d] = [
        grid[k] > at,
        grid[k + 1] > at,
        grid[k + cols + 1] > at,
        grid[k + cols] > at,
      ];
      const kind = (a ? 8 : 0) | (b ? 4 : 0) | (c ? 2 : 0) | (d ? 1 : 0);
      if (kind === 0 || kind === 15) continue;
      const [top, right, low, left] = [k * 2, (k + 1) * 2 + 1, (k + cols) * 2, k * 2 + 1];
      // The deeper side is always on the right hand, so rings never run into each other.
      if (kind === 8) link(top, left);
      else if (kind === 4) link(right, top);
      else if (kind === 2) link(low, right);
      else if (kind === 1) link(left, low);
      else if (kind === 12) link(right, left);
      else if (kind === 6) link(low, top);
      else if (kind === 3) link(left, right);
      else if (kind === 9) link(top, low);
      else if (kind === 14) link(low, left);
      else if (kind === 7) link(left, top);
      else if (kind === 11) link(top, right);
      else if (kind === 13) link(right, low);
      else if (kind === 10) {
        link(top, left);
        link(low, right);
      } else {
        link(right, top);
        link(left, low);
      }
    }
  }
  const point = (edge: number): [number, number] => {
    const k = edge >> 1;
    const other = edge & 1 ? k + cols : k + 1;
    const [p, q] = [Math.max(-99, grid[k]), Math.max(-99, grid[other])];
    const t = (at - p) / (q - p);
    const [i, j] = [k % cols, Math.floor(k / cols)];
    return [(i - 2 + (edge & 1 ? 0 : t)) * step, (j - 2 + (edge & 1 ? t : 0)) * step];
  };
  const rings: [number, number][][] = [];
  while (next.size) {
    const [first] = next.keys();
    const ring: [number, number][] = [];
    let edge: number | undefined = first;
    while (edge !== undefined && next.has(edge)) {
      ring.push(point(edge));
      const to: number | undefined = next.get(edge);
      next.delete(edge);
      edge = to;
    }
    if (ring.length > 3) rings.push(ring);
  }
  return rings;
}
