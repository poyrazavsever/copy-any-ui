/*
 * The cloth as a grid of threads, and the dye moving through it.
 *
 * A folded cloth lies on itself in layers. Every point knows where it lies in the packet (how far down it
 * hangs) and which two points of the cloth it touches, above and below. Dye enters where the packet is
 * under the surface, soaks along the threads and seeps through to the layers it touches. Nothing here
 * draws a pattern: it is only what the folds leave.
 *
 * Lengths are in widths of the cloth, which is 1 wide and 2 long.
 */

export const COLS = 256;
export const ROWS = 512;
export const SIZE = COLS * ROWS;

export type Kind = "triangle" | "square" | "spiral";
export type DyeId = "indigo" | "madder" | "weld";
export const dyes: DyeId[] = ["indigo", "madder", "weld"];

/** Fold everything beyond the line n·p = d over onto the rest. `under` is how many layers lie there already. */
export type Fold = { nx: number; ny: number; d: number; under: number };
const half = Math.SQRT1_2;
const halves: Fold[] = [
  { nx: 0, ny: 1, d: 1, under: 1 },
  { nx: 1, ny: 0, d: 0.5, under: 2 },
  { nx: 0, ny: 1, d: 0.5, under: 4 },
  { nx: 1, ny: 0, d: 0.25, under: 8 },
  { nx: 0, ny: 1, d: 0.25, under: 16 },
];
export const folds: Record<Kind, Fold[]> = {
  square: halves,
  triangle: [...halves, { nx: half, ny: -half, d: 0, under: 32 }],
  spiral: [],
};

export const SPIN = { x: 0.5, y: 0.9, turns: 6.4, pleats: 11, radius: 0.33, soft: 0.38 };
export const squeeze = (r: number) => SPIN.radius * (1 - Math.exp(-r / SPIN.soft));

/** How the packet hangs: its middle, which way is down, how far it reaches below and above, how near it comes. */
export type Packet = {
  x: number;
  y: number;
  gx: number;
  gy: number;
  below: number;
  above: number;
  zoom: number;
};
const down = (x: number, y: number) => ({ gx: x / Math.hypot(x, y), gy: y / Math.hypot(x, y) });
export const packets: Record<Kind, Packet> = {
  // The sharp corner of the triangle hangs down.
  triangle: { x: 0.095, y: 0.155, ...down(0.35, 0.94), below: 0.144, above: 0.179, zoom: 3 },
  square: { x: 0.125, y: 0.125, ...down(1, 1), below: 0.177, above: 0.177, zoom: 2.5 },
  spiral: { x: SPIN.x, y: SPIN.y, gx: 0, gy: 1, below: 0.32, above: 0.32, zoom: 1.35 },
};

export type Cloth = {
  kind: Kind;
  /** How far down the packet a point hangs, from its middle. */
  low: Float32Array;
  /** The points it touches above and below. */
  over: Int32Array;
  under: Int32Array;
  /** How easily dye gets in here from the bath. */
  open: Float32Array;
  /** How easily it runs along the threads. */
  run: Float32Array;
  /** How much seeps through from one layer to the next. */
  seep: number;
  /** One amount of dye per point, for each dye. */
  dye: Record<DyeId, Float32Array>;
};

/** Small steady noise, the same every time. */
function noise(x: number, y: number) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
function soft(x: number, y: number) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const a = noise(i, j) + (noise(i + 1, j) - noise(i, j)) * u;
  const b = noise(i, j + 1) + (noise(i + 1, j + 1) - noise(i, j + 1)) * u;
  return a + (b - a) * v;
}

const index = (x: number, y: number) => {
  const i = Math.max(0, Math.min(COLS - 1, Math.floor(x * COLS)));
  const j = Math.max(0, Math.min(ROWS - 1, Math.floor(y * COLS)));
  return j * COLS + i;
};
const bump = (d: number, width: number) => Math.exp(-((d / width) ** 2));

export function foldPoint(kind: Kind, x: number, y: number) {
  let layer = 0;
  let px = x;
  let py = y;
  for (const f of folds[kind]) {
    const side = f.nx * px + f.ny * py - f.d;
    if (side > 0) {
      px -= 2 * side * f.nx;
      py -= 2 * side * f.ny;
      layer = 2 * f.under - 1 - layer;
    }
  }
  return { x: px, y: py, layer };
}
/** The way back: which point of the cloth lies at this place in this layer. */
function unfold(kind: Kind, x: number, y: number, layer: number) {
  let px = x;
  let py = y;
  let l = layer;
  for (const f of [...folds[kind]].reverse())
    if (l >= f.under) {
      l = 2 * f.under - 1 - l;
      const side = f.nx * px + f.ny * py - f.d;
      px -= 2 * side * f.nx;
      py -= 2 * side * f.ny;
    }
  return index(px, py);
}

export function makeCloth(kind: Kind): Cloth {
  const low = new Float32Array(SIZE);
  const over = new Int32Array(SIZE);
  const under = new Int32Array(SIZE);
  const open = new Float32Array(SIZE);
  const run = new Float32Array(SIZE);
  const p = packets[kind];
  const layers = folds[kind].length ? 2 ** folds[kind].length : 1;
  for (let j = 0; j < ROWS; j++)
    for (let i = 0; i < COLS; i++) {
      const at = j * COLS + i;
      const x = (i + 0.5) / COLS;
      const y = (j + 0.5) / COLS;
      let inside = 0;
      let tied = 0;
      // How close to a fold: that is where a packet is open and drinks first.
      let edge = 0;
      if (kind === "spiral") {
        const dx = x - SPIN.x;
        const dy = y - SPIN.y;
        const r = Math.hypot(dx, dy);
        const turned = Math.atan2(dy, dx) + SPIN.turns * r;
        low[at] = squeeze(r) * Math.sin(turned);
        // Pleats: a ridge every 2π / pleats, a valley in between. Each side touches its mirror image.
        const one = (2 * Math.PI) / SPIN.pleats;
        const pleat = turned / one;
        const near = Math.round(pleat);
        const valley = Math.floor(pleat) + 0.5;
        const back = (a: number) => {
          const t = a * one - SPIN.turns * r;
          return index(SPIN.x + Math.cos(t) * r, SPIN.y + Math.sin(t) * r);
        };
        over[at] = back(2 * near - pleat);
        under[at] = back(2 * valley - pleat);
        inside = Math.abs(pleat - near) * 2;
        edge = 0.8 * bump(inside, 0.36);
        const sector = turned / (Math.PI / 3);
        tied = 0.9 * bump((sector - Math.round(sector)) * (0.12 + r), 0.03);
      } else {
        const q = foldPoint(kind, x, y);
        low[at] = (q.x - p.x) * p.gx + (q.y - p.y) * p.gy;
        over[at] = q.layer + 1 < layers ? unfold(kind, q.x, q.y, q.layer + 1) : at;
        under[at] = q.layer > 0 ? unfold(kind, q.x, q.y, q.layer - 1) : at;
        inside = Math.min(1, Math.min(q.layer, layers - 1 - q.layer) / (layers * 0.4));
        const rim = Math.min(q.x, 0.25 - q.x, q.y, 0.25 - q.y);
        edge = bump(kind === "triangle" ? Math.min(rim, Math.abs(q.x - q.y) * half) : rim, 0.013);
        // The square is pressed between two boards, the triangle is tied twice.
        if (kind === "square") {
          const off = Math.max(Math.abs(q.x - 0.125), Math.abs(q.y - 0.125));
          tied = off < 0.058 ? 1 : bump(off - 0.058, 0.007);
        } else tied = Math.max(bump(low[at] - 0.052, 0.006), bump(low[at] + 0.036, 0.006));
      }
      const thread = 0.55 * soft(x * 70, y * 9) + 0.45 * soft(x * 9 + 40, y * 70);
      const cloud = 0.6 * soft(x * 9 + 3, y * 9 + 9) + 0.4 * soft(x * 31, y * 31);
      open[at] =
        ((kind === "spiral" ? 0.0016 : 0.0035) + 0.04 * edge) *
        (1 - 0.72 * inside) *
        (1 - 0.98 * tied) *
        (0.35 + 1.3 * cloud);
      run[at] = (1 - 0.8 * tied) * (0.2 + 1.2 * thread) * (0.75 + 0.7 * edge);
    }
  const dye = {
    indigo: new Float32Array(SIZE),
    madder: new Float32Array(SIZE),
    weld: new Float32Array(SIZE),
  };
  return { kind, low, over, under, open, run, seep: kind === "spiral" ? 0.016 : 0.05, dye };
}

let next: Float32Array = new Float32Array(SIZE);
/** One step of the dye. Everything that hangs lower than `surface` is under; pass Infinity for a wet cloth in air. */
export function soak(cloth: Cloth, id: DyeId, surface: number) {
  const c = cloth.dye[id];
  const { low, over, under, open, run, seep } = cloth;
  const wet = surface === Number.POSITIVE_INFINITY ? 0.45 : 1;
  for (let j = 0; j < ROWS; j++) {
    const up = j ? -COLS : 0;
    const dn = j < ROWS - 1 ? COLS : 0;
    for (let i = 0; i < COLS; i++) {
      const at = j * COLS + i;
      const here = c[at];
      const l = c[i ? at - 1 : at];
      const r = c[i < COLS - 1 ? at + 1 : at];
      const u = c[at + up];
      const d = c[at + dn];
      const a = c[over[at]];
      const b = c[under[at]];
      // Dye runs faster through cloth that is already wet with it: that keeps the edge of a stain sharp.
      let v =
        here +
        wet *
          run[at] *
          0.13 *
          ((l - here) * (0.12 + l + here) +
            (r - here) * (0.12 + r + here) +
            (u - here) * (0.12 + u + here) +
            (d - here) * (0.12 + d + here)) *
          0.7 +
        wet * seep * (a + b - 2 * here);
      if (low[at] > surface) v += open[at] * (1.02 - here);
      next[at] = v < 0 ? 0 : v > 1 ? 1 : v;
    }
  }
  cloth.dye[id] = next;
  next = c;
}

/** One byte a dye, ready for a texture or a picture. */
export function toBytes(cloth: Cloth, out: Uint8Array | Uint8ClampedArray) {
  const { indigo, madder, weld } = cloth.dye;
  for (let i = 0; i < SIZE; i++) {
    out[i * 4] = indigo[i] * 255;
    out[i * 4 + 1] = madder[i] * 255;
    out[i * 4 + 2] = weld[i] * 255;
    out[i * 4 + 3] = 255;
  }
}

export const isClean = (cloth: Cloth) =>
  dyes.every((d) => {
    const c = cloth.dye[d];
    for (let i = 0; i < SIZE; i += 7) if (c[i] > 0.04) return false;
    return true;
  });
