/*
 * The house: a plan in metres turned into triangles. x runs to the right, z towards the viewer,
 * y up. Walls are cut at waist height so you can look in; for the lamps they stay full height.
 */

export type RoomId = "living" | "kitchen" | "study" | "bath" | "bedroom" | "hall" | "garden";

/** x0, z0, x1, z1 */
export type Rect = [number, number, number, number];

export const PLAN: Record<RoomId, Rect> = {
  living: [0, 5, 6, 9.2],
  kitchen: [6, 5, 10.8, 9.2],
  study: [0, 0, 3.6, 3.7],
  bath: [3.6, 0, 6, 3.7],
  bedroom: [6, 0, 10.8, 3.7],
  hall: [0, 3.7, 10.8, 5],
  garden: [-2.6, -1.7, 13, 12.3],
};

export interface Bulb {
  id: string;
  room: RoomId;
  at: [number, number, number];
  /** Brightness at full level. */
  power: number;
}

export const BULBS: Bulb[] = [
  { id: "floor", room: "living", at: [0.62, 1.42, 5.72], power: 1.5 },
  { id: "table", room: "living", at: [5.42, 0.86, 8.66], power: 0.8 },
  { id: "shelf", room: "living", at: [3.1, 1.3, 5.36], power: 0.5 },
  { id: "pendant", room: "kitchen", at: [7.72, 1.36, 7.55], power: 1.5 },
  { id: "counter", room: "kitchen", at: [9.5, 1.28, 5.62], power: 0.75 },
  { id: "desk", room: "study", at: [0.62, 1.12, 0.66], power: 0.8 },
  { id: "corner", room: "study", at: [3.1, 1.36, 0.5], power: 0.95 },
  { id: "mirror", room: "bath", at: [4.3, 1.5, 0.42], power: 1 },
  { id: "left", room: "bedroom", at: [6.52, 0.84, 0.5], power: 0.75 },
  { id: "right", room: "bedroom", at: [9.42, 0.84, 0.5], power: 0.75 },
  { id: "front", room: "hall", at: [1.6, 1.5, 4.35], power: 0.6 },
  { id: "back", room: "hall", at: [8.4, 1.5, 4.35], power: 0.6 },
  { id: "deck", room: "garden", at: [0.5, 0.46, 10.9], power: 0.7 },
  { id: "path", room: "garden", at: [-1.35, 0.62, 5.5], power: 0.6 },
];

const WALL = 1.2;
const FULL = 2.5;
const THICK = 0.16;

type Rgb = [number, number, number];
type Purpose = "see" | "lamp" | "sky";

interface Look {
  /** Rounding of the edges. */
  r?: number;
  /** 1 oak boards, 2 tiles, 3 decking, 4 grass, 5 cloth, 6 leaves. */
  mat?: number;
  /** Number of the bulb that makes it glow. */
  glow?: number;
  only?: Purpose[];
  /** Leans the box towards z, in radians. */
  tilt?: number;
}

const C = {
  wall: [0.6, 0.52, 0.45],
  slab: [0.13, 0.108, 0.095],
  grass: [0.105, 0.105, 0.075],
  leaf: [0.13, 0.15, 0.09],
  oak: [0.43, 0.27, 0.16],
  walnut: [0.22, 0.125, 0.075],
  pine: [0.56, 0.38, 0.23],
  linen: [0.66, 0.58, 0.49],
  white: [0.76, 0.71, 0.64],
  rust: [0.5, 0.19, 0.1],
  clay: [0.6, 0.33, 0.21],
  olive: [0.27, 0.27, 0.15],
  ink: [0.055, 0.05, 0.048],
  stone: [0.3, 0.265, 0.235],
  tile: [0.5, 0.49, 0.45],
  brass: [0.55, 0.38, 0.18],
  blue: [0.17, 0.21, 0.25],
  shade: [0.8, 0.7, 0.56],
} satisfies Record<string, Rgb>;

const STRIDE = 11;

class Builder {
  data: number[] = [];
  lists: Record<Purpose, number[]> = { see: [], lamp: [], sky: [] };
  private spot = { x: 0, y: 0, z: 0, cos: 1, sin: 0 };

  /** Draws `part` around its own origin, then puts it at x, z and turns it. */
  place(x: number, z: number, turn: number, part: () => void, y = 0) {
    const before = this.spot;
    this.spot = { x, y, z, cos: Math.cos(turn), sin: Math.sin(turn) };
    part();
    this.spot = before;
  }

  private vertex(p: Rgb, n: Rgb, color: Rgb, look: Look) {
    const { x, y, z, cos, sin } = this.spot;
    this.data.push(
      x + p[0] * cos + p[2] * sin,
      y + p[1],
      z - p[0] * sin + p[2] * cos,
      n[0] * cos + n[2] * sin,
      n[1],
      -n[0] * sin + n[2] * cos,
      ...color,
      look.mat ?? 0,
      look.glow ?? -1,
    );
    return this.data.length / STRIDE - 1;
  }

  private faces(index: number[], look: Look) {
    for (const purpose of look.only ?? (["see", "lamp", "sky"] as Purpose[])) {
      this.lists[purpose].push(...index);
    }
  }

  /** A box standing on y, centred on x and z, with softly rounded edges. */
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: Rgb,
    look: Look = {},
  ) {
    const half = [w / 2, h / 2, d / 2];
    const r = Math.min(look.r ?? 0.018, ...half);
    const cos = Math.cos(look.tilt ?? 0);
    const sin = Math.sin(look.tilt ?? 0);
    const lean = (v: Rgb): Rgb => [v[0], v[1] * cos - v[2] * sin, v[1] * sin + v[2] * cos];
    const id: number[] = [];
    for (let corner = 0; corner < 8; corner++) {
      const sign = [corner & 1 ? 1 : -1, corner & 2 ? 1 : -1, corner & 4 ? 1 : -1];
      for (let axis = 0; axis < 3; axis++) {
        const p = lean(sign.map((s, i) => s * (half[i] - (i === axis ? 0 : r))) as Rgb);
        const n = lean(sign.map((s, i) => (i === axis ? s : 0)) as Rgb);
        id.push(this.vertex([x + p[0], y + h / 2 + p[1], z + p[2]], n, color, look));
      }
    }
    const out: number[] = [];
    const quad = (a: number, b: number, c: number, e: number) => out.push(a, b, c, b, e, c);
    for (let axis = 0; axis < 3; axis++) {
      const u = 1 << ((axis + 1) % 3);
      const v = 1 << ((axis + 2) % 3);
      const own = 1 << axis;
      for (const s of [0, own]) {
        quad(
          id[s * 3 + axis],
          id[(s | u) * 3 + axis],
          id[(s | v) * 3 + axis],
          id[(s | u | v) * 3 + axis],
        );
      }
      // The edges that run along this axis join the two other directions.
      const a = (axis + 1) % 3;
      const b = (axis + 2) % 3;
      for (const s of [0, u, v, u | v]) {
        quad(id[s * 3 + a], id[s * 3 + b], id[(s | own) * 3 + a], id[(s | own) * 3 + b]);
      }
    }
    for (let corner = 0; corner < 8; corner++)
      out.push(...[0, 1, 2].map((a) => id[corner * 3 + a]));
    this.faces(out, look);
  }

  /** A round post, a pot, a lampshade: from radius `low` to radius `high`. */
  tube(
    x: number,
    y: number,
    z: number,
    low: number,
    high: number,
    h: number,
    color: Rgb,
    look: Look & { open?: boolean } = {},
  ) {
    const n = Math.max(low, high) > 0.12 ? 28 : 10;
    const slope = (low - high) / h;
    const out: number[] = [];
    let last: number[] = [];
    const top = look.open ? -1 : this.vertex([x, y + h, z], [0, 1, 0], color, look);
    let rim = -1;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      const l = Math.hypot(1, slope);
      const normal: Rgb = [c / l, slope / l, s / l];
      const now = [
        this.vertex([x + c * low, y, z + s * low], normal, color, look),
        this.vertex([x + c * high, y + h, z + s * high], normal, color, look),
      ];
      if (last.length) out.push(last[0], now[0], last[1], now[0], now[1], last[1]);
      if (top >= 0) {
        const edge = this.vertex([x + c * high, y + h, z + s * high], [0, 1, 0], color, look);
        if (rim >= 0) out.push(top, rim, edge);
        rim = edge;
      }
      last = now;
    }
    this.faces(out, look);
  }

  /** An uneven ball: bushes, treetops, cushions. */
  ball(
    x: number,
    y: number,
    z: number,
    r: number,
    color: Rgb,
    look: Look & { flat?: number } = {},
  ) {
    const seed = x * 3.1 + z * 5.7 + y;
    const rows = 9;
    const cols = 14;
    const bump = look.mat === 6 ? 0.13 : 0;
    const start = this.data.length / STRIDE;
    const out: number[] = [];
    for (let j = 0; j <= rows; j++) {
      const v = (j / rows) * Math.PI;
      for (let i = 0; i <= cols; i++) {
        const u = (i / cols) * Math.PI * 2;
        const n: Rgb = [Math.sin(v) * Math.cos(u), Math.cos(v), Math.sin(v) * Math.sin(u)];
        const k = r * (1 + bump * Math.sin(n[0] * 5 + seed) * Math.cos(n[2] * 6 - seed + n[1] * 4));
        this.vertex([x + n[0] * k, y + n[1] * k * (look.flat ?? 1), z + n[2] * k], n, color, look);
        if (i < cols && j < rows) {
          const a = start + j * (cols + 1) + i;
          out.push(a, a + 1, a + cols + 1, a + 1, a + cols + 2, a + cols + 1);
        }
      }
    }
    this.faces(out, look);
  }
}

type Hole = { at: number; wide: number; door?: boolean };

/** One straight wall with its doors and windows; `along` is the axis it runs on. */
function wall(b: Builder, along: "x" | "z", line: number, from: number, to: number, holes: Hole[]) {
  const piece = (start: number, end: number, y: number, h: number, look: Look, color = C.wall) => {
    if (end - start < 0.01) return;
    const mid = (start + end) / 2;
    if (along === "x") b.box(mid, y, line, end - start, h, THICK, color, look);
    else b.box(line, y, mid, THICK, h, end - start, color, look);
  };
  const solid = (start: number, end: number) => {
    piece(start, end, 0, WALL, { r: 0.008, only: ["see", "sky"] });
    piece(start, end, 0, FULL, { r: 0, only: ["lamp"] });
  };
  let x = from;
  for (const hole of holes) {
    const a = hole.at - hole.wide / 2;
    const z = hole.at + hole.wide / 2;
    solid(x, a);
    if (hole.door) {
      piece(a, z, 2.05, FULL - 2.05, { r: 0, only: ["lamp"] });
    } else {
      piece(a, z, 0, 0.5, { r: 0.008 });
      piece(a, z, WALL - 0.05, 0.05, { r: 0.006, only: ["see", "sky"] }, C.walnut);
      piece(a, z, 2.1, FULL - 2.1, { r: 0, only: ["lamp"] });
      for (const edge of [a + 0.03, z - 0.03, hole.at]) {
        piece(edge - 0.02, edge + 0.02, 0.5, WALL - 0.5, { r: 0.004 }, C.walnut);
      }
    }
    x = z;
  }
  solid(x, to);
}

function chair(b: Builder, x: number, z: number, turn: number, color: Rgb) {
  b.place(x, z, turn, () => {
    b.box(0, 0.42, 0, 0.42, 0.05, 0.42, color, { r: 0.02 });
    b.box(0, 0.6, -0.2, 0.42, 0.24, 0.035, color, { r: 0.015, tilt: -0.1 });
    for (const [i, k] of [
      [-0.18, -0.18],
      [0.18, -0.18],
      [-0.18, 0.18],
      [0.18, 0.18],
    ]) {
      b.tube(i, 0, k, 0.012, 0.018, k < 0 ? 0.68 : 0.43, C.walnut);
    }
  });
}

function shadeLamp(b: Builder, x: number, z: number, base: number, top: number, bulb: number) {
  const tall = top - base > 0.7;
  const r = tall ? 0.21 : 0.15;
  b.tube(x, base, z, tall ? 0.14 : 0.08, tall ? 0.14 : 0.07, 0.025, C.brass, { only: ["see"] });
  b.tube(x, base, z, 0.012, 0.012, top - base, C.brass, { only: ["see"] });
  b.tube(x, top - 0.13, z, r, r * 0.74, 0.27, C.shade, { glow: bulb, only: ["see"], open: true });
}

function plant(b: Builder, x: number, z: number, size: number) {
  b.tube(x, 0, z, size * 0.3, size * 0.38, size * 0.6, C.clay);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const far = size * (0.18 + (i % 3) * 0.14);
    b.place(x + Math.cos(a) * far, z + Math.sin(a) * far, -a + Math.PI / 2, () => {
      const h = size * (1.5 - (i % 3) * 0.3);
      b.box(0, size * 0.5, 0, size * 0.2, h, 0.012, [0.16, 0.22, 0.1], {
        r: 0.005,
        tilt: 0.28 + (i % 3) * 0.16,
      });
    });
  }
}

function bush(b: Builder, x: number, z: number, r: number, tone = 1) {
  const color = C.leaf.map((c) => c * tone) as Rgb;
  b.ball(x, r * 0.62, z, r, color, { mat: 6, flat: 0.8 });
  b.ball(x + r * 0.75, r * 0.42, z + r * 0.35, r * 0.64, color, { mat: 6, flat: 0.8 });
  b.ball(x - r * 0.6, r * 0.38, z + r * 0.55, r * 0.55, color, { mat: 6, flat: 0.8 });
}

function tree(b: Builder, x: number, z: number, h: number) {
  b.tube(x, 0, z, 0.07, 0.04, h * 0.62, C.walnut);
  const tufts = [
    [0, 0.8, 0, 0.3],
    [0.24, 0.66, 0.1, 0.22],
    [-0.22, 0.68, 0.12, 0.23],
    [0.06, 0.64, -0.24, 0.22],
    [-0.08, 0.6, 0.27, 0.19],
    [0.1, 0.95, 0.04, 0.18],
  ];
  for (const [i, j, k, r] of tufts) {
    b.ball(x + i * h * 0.75, j * h, z + k * h * 0.75, r * h * 0.72, C.leaf, { mat: 6, flat: 0.86 });
  }
}

export interface Mesh {
  vertices: Float32Array;
  index: Record<Purpose, Uint32Array>;
  stride: number;
}

export function buildHouse(): Mesh {
  const b = new Builder();
  const bulb = (id: string, room: RoomId) => BULBS.findIndex((l) => l.id === id && l.room === room);

  // Ground, floors
  const [gx0, gz0, gx1, gz1] = PLAN.garden;
  b.box((gx0 + gx1) / 2, -0.5, (gz0 + gz1) / 2, gx1 - gx0, 0.42, gz1 - gz0, C.slab, { r: 0.05 });
  b.box((gx0 + gx1) / 2, -0.12, (gz0 + gz1) / 2, gx1 - gx0 - 0.5, 0.08, gz1 - gz0 - 0.5, C.grass, {
    mat: 4,
  });
  b.box(5.4, -0.1, 4.6, 11.16, 0.09, 9.56, C.stone, { r: 0.01 });
  const floor = (id: RoomId, color: Rgb, mat: number) => {
    const [x0, z0, x1, z1] = PLAN[id];
    b.box((x0 + x1) / 2, -0.05, (z0 + z1) / 2, x1 - x0, 0.05, z1 - z0, color, { r: 0, mat });
  };
  floor("living", C.oak, 1);
  floor("kitchen", C.stone, 2);
  floor("study", C.oak, 1);
  floor("bath", C.tile, 2);
  floor("bedroom", C.oak, 1);
  floor("hall", C.oak, 1);

  // Walls
  wall(b, "x", 0, -0.08, 10.88, [
    { at: 1.8, wide: 1.5 },
    { at: 4.8, wide: 0.8 },
    { at: 8, wide: 1.6 },
  ]);
  wall(b, "x", 3.7, 0, 10.8, [
    { at: 2.7, wide: 0.9, door: true },
    { at: 5.3, wide: 0.85, door: true },
    { at: 6.8, wide: 0.9, door: true },
  ]);
  wall(b, "x", 5, 0, 10.8, [
    { at: 4.9, wide: 1.3, door: true },
    { at: 7.1, wide: 1.1, door: true },
  ]);
  wall(b, "x", 9.2, -0.08, 10.88, [
    { at: 1.75, wide: 1.9 },
    { at: 4.1, wide: 1.5, door: true },
    { at: 8.5, wide: 2.2 },
  ]);
  wall(b, "z", 0, 0.08, 9.12, [
    { at: 1.9, wide: 1.2 },
    { at: 4.35, wide: 0.95, door: true },
    { at: 7.4, wide: 1.6 },
  ]);
  wall(b, "z", 10.8, 0.08, 9.12, [
    { at: 1.9, wide: 1.3 },
    { at: 7.2, wide: 1.5 },
  ]);
  wall(b, "z", 3.6, 0.08, 3.62, []);
  wall(b, "z", 6, 0.08, 3.62, []);
  wall(b, "z", 6, 5.08, 9.12, [{ at: 7.6, wide: 1.4, door: true }]);

  // Living room
  b.box(2.75, 0, 7.25, 3.5, 0.02, 2.5, [0.5, 0.36, 0.26], { mat: 5, r: 0.008 });
  b.box(2.75, 0.004, 7.25, 3.2, 0.02, 2.2, [0.6, 0.47, 0.35], { mat: 5, r: 0.008 });
  b.place(0.72, 7.3, Math.PI / 2, () => {
    b.box(0, 0.1, 0, 2.5, 0.3, 0.92, C.rust, { r: 0.07, mat: 5 });
    b.box(0, 0.3, -0.38, 2.5, 0.48, 0.22, C.rust, { r: 0.09, mat: 5 });
    for (const x of [-1.16, 1.16]) b.box(x, 0.12, 0, 0.22, 0.46, 0.92, C.rust, { r: 0.09, mat: 5 });
    for (const x of [-0.52, 0.52]) {
      b.box(x, 0.36, 0.08, 1.02, 0.17, 0.74, [0.56, 0.22, 0.12], { r: 0.07, mat: 5 });
    }
    b.box(-0.82, 0.52, -0.14, 0.42, 0.38, 0.14, C.linen, { r: 0.06, mat: 5, tilt: -0.35 });
    b.box(0.86, 0.52, -0.14, 0.4, 0.36, 0.14, C.olive, { r: 0.06, mat: 5, tilt: -0.35 });
  });
  b.tube(2.65, 0.33, 7.3, 0.52, 0.52, 0.045, C.walnut);
  b.tube(2.65, 0, 7.3, 0.2, 0.16, 0.33, C.walnut);
  b.box(2.52, 0.375, 7.42, 0.3, 0.03, 0.22, C.linen, { r: 0.006 });
  b.tube(2.86, 0.375, 7.18, 0.045, 0.055, 0.09, C.clay);
  b.place(4.55, 6.65, -2.2, () => {
    b.box(0, 0.12, 0.04, 0.78, 0.26, 0.76, C.olive, { r: 0.09, mat: 5 });
    b.box(0, 0.3, -0.3, 0.78, 0.52, 0.2, C.olive, { r: 0.09, mat: 5, tilt: -0.14 });
    for (const x of [-0.34, 0.34])
      b.box(x, 0.2, 0.02, 0.15, 0.36, 0.7, C.olive, { r: 0.07, mat: 5 });
  });
  b.box(2.4, 0, 5.26, 2.9, 0.92, 0.34, C.walnut, { r: 0.01 });
  for (let i = 0; i < 34; i++) {
    const tone = [C.linen, C.rust, C.olive, C.blue, C.clay, C.white][(i * 5 + (i % 4)) % 6];
    const tall = 0.17 + ((i * 7) % 5) * 0.018;
    if (i % 12 < 10) b.box(1.08 + i * 0.077, 0.92, 5.27, 0.058, tall, 0.2, tone, { r: 0.004 });
  }
  shadeLamp(b, 0.62, 5.72, 0, 1.42, bulb("floor", "living"));
  b.tube(5.42, 0.5, 8.66, 0.27, 0.27, 0.03, C.walnut);
  b.tube(5.42, 0, 8.66, 0.03, 0.03, 0.5, C.walnut);
  shadeLamp(b, 5.42, 8.66, 0.53, 0.86, bulb("table", "living"));
  plant(b, 0.55, 8.72, 0.48);

  // Kitchen
  b.box(9.03, 0, 5.4, 3.3, 0.86, 0.62, C.olive, { r: 0.01 });
  b.box(9.03, 0.86, 5.4, 3.36, 0.045, 0.66, C.white, { r: 0.012 });
  b.box(10.42, 0, 6.35, 0.6, 0.86, 1.3, C.olive, { r: 0.01 });
  b.box(10.42, 0.86, 6.35, 0.64, 0.045, 1.32, C.white, { r: 0.012 });
  b.box(9.05, 0.906, 5.42, 0.56, 0.012, 0.42, C.ink, { r: 0.004 });
  for (const [i, k] of [
    [8.92, 5.33],
    [9.18, 5.33],
    [8.92, 5.53],
    [9.18, 5.53],
  ]) {
    b.tube(i, 0.918, k, 0.075, 0.075, 0.008, C.stone);
  }
  b.tube(8.94, 0.925, 5.52, 0.09, 0.1, 0.13, C.rust);
  b.box(10.4, 0.904, 6.35, 0.4, 0.006, 0.52, C.ink, { r: 0.002 });
  b.tube(10.62, 0.9, 6.35, 0.014, 0.014, 0.26, C.brass);
  b.box(10.38, 0, 8.72, 0.72, 1.18, 0.72, C.white, { r: 0.03 });
  b.box(9.9, 0.906, 5.36, 0.3, 0.03, 0.2, C.pine, { r: 0.008 });
  b.box(9.5, 1.3, 5.16, 1.5, 0.035, 0.05, C.shade, {
    glow: bulb("counter", "kitchen"),
    only: ["see"],
  });
  b.tube(7.72, 0.7, 7.55, 0.66, 0.66, 0.045, C.pine);
  b.tube(7.72, 0, 7.55, 0.24, 0.07, 0.7, C.pine);
  chair(b, 7.72, 6.68, 0, C.walnut);
  chair(b, 7.72, 8.42, Math.PI, C.walnut);
  chair(b, 6.86, 7.6, Math.PI / 2, C.walnut);
  chair(b, 8.6, 7.5, -Math.PI / 2, C.walnut);
  b.tube(7.78, 0.745, 7.6, 0.13, 0.19, 0.07, C.clay);
  for (const [i, k] of [
    [7.74, 7.58],
    [7.84, 7.62],
    [7.78, 7.68],
  ]) {
    b.ball(i, 0.83, k, 0.052, [0.62, 0.3, 0.09]);
  }
  b.tube(7.72, 1.46, 7.55, 0.008, 0.008, 0.6, C.brass, { only: ["see"] });
  b.tube(7.72, 1.3, 7.55, 0.27, 0.06, 0.18, C.shade, {
    glow: bulb("pendant", "kitchen"),
    only: ["see"],
    open: true,
  });

  // Study
  b.box(0.52, 0.7, 1.35, 0.72, 0.04, 1.75, C.pine, { r: 0.012 });
  for (const k of [0.56, 2.14]) b.box(0.52, 0, k, 0.62, 0.7, 0.04, C.pine);
  b.box(0.36, 0.76, 1.45, 0.04, 0.36, 0.62, C.ink, { r: 0.012 });
  b.box(0.36, 0.74, 1.45, 0.14, 0.03, 0.2, C.ink);
  b.box(0.7, 0.74, 1.45, 0.16, 0.018, 0.42, C.white, { r: 0.006 });
  b.box(0.62, 0.74, 2.0, 0.22, 0.05, 0.3, C.rust, { r: 0.006 });
  chair(b, 1.28, 1.45, -Math.PI / 2 - 0.3, C.rust);
  b.tube(0.62, 0.74, 0.66, 0.08, 0.08, 0.02, C.brass, { only: ["see"] });
  b.tube(0.62, 0.74, 0.66, 0.011, 0.011, 0.36, C.brass, { only: ["see"] });
  b.tube(0.62, 1.06, 0.66, 0.13, 0.05, 0.13, C.shade, {
    glow: bulb("desk", "study"),
    only: ["see"],
    open: true,
  });
  b.box(2.2, 0, 1.9, 1.5, 0.018, 1.9, [0.34, 0.2, 0.13], { mat: 5, r: 0.006 });
  b.place(3.02, 1.7, -Math.PI / 2, () => {
    b.box(0, 0.1, 0, 1.5, 0.26, 0.72, C.blue, { r: 0.08, mat: 5 });
    b.box(0, 0.28, -0.29, 1.5, 0.42, 0.18, C.blue, { r: 0.08, mat: 5 });
    b.box(0.4, 0.38, -0.08, 0.38, 0.34, 0.13, C.clay, { r: 0.05, mat: 5, tilt: -0.35 });
  });
  shadeLamp(b, 3.1, 0.5, 0, 1.36, bulb("corner", "study"));
  b.box(1.0, 0, 3.44, 1.5, 0.72, 0.3, C.walnut, { r: 0.01 });
  b.tube(0.6, 0.72, 3.44, 0.07, 0.1, 0.15, C.white);
  b.ball(0.6, 0.98, 3.44, 0.15, [0.16, 0.2, 0.09], { mat: 6 });

  // Bathroom
  b.box(5.42, 0, 1.25, 0.86, 0.5, 1.9, C.white, { r: 0.08 });
  b.box(5.42, 0.49, 1.25, 0.64, 0.016, 1.66, C.blue, { r: 0.006 });
  b.tube(5.42, 0.5, 0.36, 0.016, 0.016, 0.22, C.brass);
  b.box(4.3, 0.5, 0.32, 0.95, 0.24, 0.44, C.walnut, { r: 0.012 });
  b.tube(4.3, 0.74, 0.34, 0.15, 0.2, 0.1, C.white);
  b.box(4.3, 0.98, 0.1, 0.8, 0.2, 0.02, C.blue, { r: 0.004 });
  b.box(4.3, 1.2, 0.14, 0.8, 0.045, 0.06, C.shade, { glow: bulb("mirror", "bath"), only: ["see"] });
  b.box(3.86, 0, 1.75, 0.2, 0.78, 0.42, C.white, { r: 0.03 });
  b.tube(4.16, 0, 1.75, 0.14, 0.2, 0.4, C.white);
  b.box(4.5, 0, 2.75, 1.05, 0.024, 0.62, C.clay, { mat: 5, r: 0.008 });

  // Bedroom
  b.box(7.95, 0, 1.75, 2.9, 0.02, 2.5, [0.46, 0.4, 0.33], { mat: 5, r: 0.008 });
  b.box(7.95, 0.12, 1.25, 1.86, 0.2, 2.1, C.walnut, { r: 0.02 });
  b.box(7.95, 0.12, 0.22, 2.0, 0.78, 0.09, C.walnut, { r: 0.03 });
  b.box(7.95, 0.3, 1.28, 1.76, 0.2, 2.02, C.white, { r: 0.07, mat: 5 });
  b.box(7.95, 0.36, 1.62, 1.86, 0.19, 1.42, C.clay, { r: 0.08, mat: 5 });
  b.box(7.95, 0.41, 0.98, 1.84, 0.17, 0.26, C.linen, { r: 0.07, mat: 5 });
  for (const x of [7.52, 8.38]) {
    b.box(x, 0.48, 0.54, 0.7, 0.16, 0.42, C.white, { r: 0.07, mat: 5, tilt: 0.24 });
  }
  for (const [x, id] of [
    [6.52, "left"],
    [9.42, "right"],
  ] as const) {
    b.box(x, 0, 0.42, 0.46, 0.46, 0.42, C.walnut, { r: 0.012 });
    shadeLamp(b, x, 0.5, 0.46, 0.84, bulb(id, "bedroom"));
  }
  b.box(10.46, 0, 2.6, 0.5, 1.16, 1.7, C.pine, { r: 0.01 });
  for (const k of [2.17, 2.6, 3.03]) b.box(10.2, 0.05, k + 0.21, 0.012, 1.04, 0.012, C.walnut);
  b.box(7.95, 0, 2.62, 1.3, 0.34, 0.38, C.linen, { r: 0.06, mat: 5 });

  // Hall
  b.box(5.2, 0, 4.36, 8.2, 0.016, 0.72, C.rust, { mat: 5, r: 0.006 });
  b.box(9.9, 0, 4.36, 0.9, 0.7, 0.34, C.walnut, { r: 0.012 });
  b.tube(9.9, 0.7, 4.36, 0.07, 0.05, 0.24, C.clay);
  for (const [x, id] of [
    [1.6, "front"],
    [8.4, "back"],
  ] as const) {
    b.tube(x, 1.6, 4.35, 0.006, 0.006, 0.45, C.brass, { only: ["see"] });
    b.ball(x, 1.5, 4.35, 0.11, C.shade, { glow: bulb(id, "hall"), only: ["see"] });
  }

  // Garden: deck, path, planting
  b.box(3, -0.08, 10.45, 6.1, 0.08, 2.3, C.pine.map((c) => c * 0.55) as Rgb, { mat: 3, r: 0.01 });
  for (let i = 0; i < 3; i++) {
    b.box(-0.72 - i * 0.72, -0.07, 4.35, 0.6, 0.06, 1.2, C.stone, { r: 0.015 });
  }
  b.place(4.5, 10.45, -2.5, () => {
    b.box(0, 0.2, 0.1, 0.66, 0.07, 1.1, C.pine, { r: 0.02 });
    b.box(0, 0.27, 0.12, 0.6, 0.08, 1.04, C.linen, { r: 0.035, mat: 5 });
    b.box(0, 0.24, -0.5, 0.62, 0.48, 0.08, C.linen, { r: 0.035, mat: 5, tilt: -0.5 });
    for (const x of [-0.28, 0.28]) b.box(x, 0, 0.1, 0.05, 0.2, 0.9, C.pine);
  });
  b.tube(3.3, 0, 10.75, 0.2, 0.24, 0.32, C.stone);
  b.box(1.5, 0, 10.9, 1.5, 0.36, 0.5, C.pine, { r: 0.02 });
  b.box(1.5, 0.36, 10.9, 1.44, 0.07, 0.46, C.linen, { r: 0.03, mat: 5 });
  const deck = bulb("deck", "garden");
  b.box(0.5, 0, 10.9, 0.24, 0.03, 0.24, C.ink, { only: ["see"] });
  b.box(0.5, 0.03, 10.9, 0.17, 0.34, 0.17, C.shade, { glow: deck, only: ["see"], r: 0.03 });
  b.box(0.5, 0.37, 10.9, 0.24, 0.03, 0.24, C.ink, { only: ["see"] });
  const path = bulb("path", "garden");
  b.tube(-1.35, 0, 5.5, 0.018, 0.018, 0.5, C.ink, { only: ["see"] });
  b.tube(-1.35, 0.5, 5.5, 0.075, 0.075, 0.1, C.shade, { glow: path, only: ["see"] });
  b.tube(-1.35, 0.6, 5.5, 0.12, 0.1, 0.025, C.ink, { only: ["see"] });

  tree(b, 11.95, 10.9, 2.5);
  tree(b, -1.5, -0.7, 2.2);
  tree(b, 12, 0.2, 1.9);
  for (const [x, z, r, tone] of [
    [-1.6, 1.4, 0.42, 1],
    [-1.75, 2.6, 0.3, 1.25],
    [-1.6, 7.4, 0.4, 0.9],
    [-1.7, 8.7, 0.52, 1.1],
    [-1.4, 10.3, 0.36, 1.3],
    [-1.6, 11.4, 0.44, 0.9],
    [7.3, 10.3, 0.4, 1.1],
    [8.5, 10.15, 0.32, 1.35],
    [9.6, 10.35, 0.46, 0.95],
    [7.9, 11.4, 0.3, 1.2],
    [10.4, 11.5, 0.4, 1.1],
    [12, 8.6, 0.42, 1],
    [11.9, 7.2, 0.32, 1.3],
    [12.05, 5.6, 0.46, 0.95],
    [12, 3.6, 0.36, 1.2],
    [1.2, -0.95, 0.34, 1.1],
    [3.2, -1, 0.42, 0.95],
    [6.2, -0.95, 0.36, 1.2],
    [8.4, -1, 0.44, 1],
    [10.4, -0.95, 0.32, 1.3],
  ]) {
    bush(b, x, z, r, tone);
  }
  for (const [x, z, r] of [
    [6.8, 11.2, 0.16],
    [7.02, 11.42, 0.1],
    [11.7, 9.6, 0.18],
    [-1.9, 6.2, 0.14],
    [12.3, 4.6, 0.15],
  ]) {
    b.ball(x, r * 0.3, z, r, C.stone, { flat: 0.7 });
  }

  return {
    vertices: new Float32Array(b.data),
    index: {
      see: new Uint32Array(b.lists.see),
      lamp: new Uint32Array(b.lists.lamp),
      sky: new Uint32Array(b.lists.sky),
    },
    stride: STRIDE,
  };
}
