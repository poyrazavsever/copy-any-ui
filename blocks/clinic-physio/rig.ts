import type { PlaceId } from "./physio";

/**
 * A small standing person made of numbers. Joints live in three dimensions, so the figure can really
 * turn; the outline around all limbs is traced as one soft path.
 * Units: the figure is about 680 high, y points up, z points out of the chest. Angles are in degrees.
 */
export const VIEW = { w: 440, h: 720, cx: 220, floor: 700 };

const REST = {
  yaw: 0,
  lean: 0,
  side: 0,
  nod: 0,
  tilt: 0,
  shift: 0,
  // the arm on the viewer's right: forward, outward, elbow bend, forearm turned in
  lf: 3,
  la: 11,
  le: 12,
  li: 4,
  // the arm on the viewer's left
  rf: 3,
  ra: 11,
  re: 12,
  ri: 4,
  // legs: forward, outward, knee bend, toes down
  lh: 0,
  lo: 4,
  lk: 0,
  lt: 0,
  rh: 0,
  ro: 4,
  rk: 0,
  rt: 0,
};

export type Pose = typeof REST;
export const POSE_KEYS = Object.keys(REST) as (keyof Pose)[];

const pose = (change: Partial<Pose>): Pose => ({ ...REST, ...change });

export const POSES: Record<PlaceId, Pose> = {
  neck: pose({ yaw: 24, tilt: 20, nod: 8, side: 4, la: 14, ra: 9 }),
  shoulder: pose({ yaw: -30, side: 8, tilt: 9, nod: 6, la: 46, lf: 10, le: 34, li: 20 }),
  elbow: pose({ yaw: -38, side: -6, tilt: -8, nod: 12, rf: 22, re: 92, ra: 24 }),
  back: pose({
    yaw: 74,
    lean: 17,
    nod: 6,
    rf: -40,
    re: 104,
    ra: 14,
    shift: -20,
    lf: 30,
    le: 16,
    lk: 8,
    rk: 8,
  }),
  wrist: pose({ yaw: 40, side: 5, tilt: 6, nod: 16, lf: 24, le: 78, la: 22 }),
  hip: pose({ yaw: 18, side: -9, tilt: -6, nod: 6, ra: 42, ri: 90, re: 6, ro: 9, lo: 5 }),
  knee: pose({ yaw: 54, lean: 9, nod: 16, lh: 46, lk: 62, lt: 14, lf: 22, rf: 12 }),
  ankle: pose({ yaw: -54, lean: 7, nod: 18, rh: 30, rk: 38, rt: 26, rf: 18, lf: 12, ra: 14 }),
};

/** Standing up from a chair and sitting down again: 0 stands, 1 touches the seat. Seen from the side. */
export function sitPose(t: number): Pose {
  const lean = 10 * t + 30 * Math.sin(Math.PI * t);
  const arms = lean + 6 + 70 * t;
  return pose({
    yaw: 90,
    lean,
    nod: -lean * 0.35,
    lh: 86 * t,
    rh: 86 * t,
    lk: 90 * t,
    rk: 90 * t,
    lf: arms,
    rf: arms,
    le: 10,
    re: 10,
    la: 4,
    ra: 4,
    shift: 8,
  });
}

type V = [number, number, number];
type Ball = [number, number, number];

const rad = Math.PI / 180;
const add = (a: V, b: V, n = 1): V => [a[0] + b[0] * n, a[1] + b[1] * n, a[2] + b[2] * n];
const mix = (a: V, b: V, t: number): V => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

function pitch([x, y, z]: V, deg: number): V {
  const c = Math.cos(deg * rad);
  const s = Math.sin(deg * rad);
  return [x, y * c - z * s, y * s + z * c];
}

function roll([x, y, z]: V, deg: number): V {
  const c = Math.cos(deg * rad);
  const s = Math.sin(deg * rad);
  return [x * c + y * s, -x * s + y * c, z];
}

/** A direction that hangs straight down at 0, goes forward by f and away from the body by a. */
function hang(f: number, a: number, way: number): V {
  const c = Math.cos(f * rad);
  return [way * c * Math.sin(a * rad), -c * Math.cos(a * rad), Math.sin(f * rad)];
}

const PELVIS: V = [0, 372, 0];

/** Rounds a chain: a curve through every ball instead of straight pieces with corners. */
function soften(chain: Ball[]): Ball[] {
  const out: Ball[] = [];
  for (let n = 0; n < chain.length - 1; n++) {
    const b = chain[n] as Ball;
    const c = chain[n + 1] as Ball;
    const a = chain[n - 1] ?? b;
    const d = chain[n + 2] ?? c;
    for (const t of [0, 1 / 3, 2 / 3]) {
      out.push(
        b.map((_, k) => {
          const [p, q, r, s] = [a[k], b[k], c[k], d[k]] as [number, number, number, number];
          return (
            q + 0.5 * t * (r - p + t * (2 * p - 5 * q + 4 * r - s + t * (3 * (q - r) + s - p)))
          );
        }) as Ball,
      );
    }
  }
  out.push(chain[chain.length - 1] as Ball);
  return out;
}

export type Dots = Record<PlaceId, [number, number]>;

/** Turns a pose into chains of balls on the page, one chain per limb, and the eight places. */
export function solve(p: Pose): { limbs: Ball[][]; dots: Dots } {
  // The spine bends over its length instead of folding at one point.
  const body = (v: V): V => {
    const t = Math.min(1, Math.max(0, (v[1] - 372) / 110));
    const d = add(v, PELVIS, -1);
    return add(roll(pitch(d, p.lean * t), p.side * t), PELVIS);
  };
  const turn = (v: V) => roll(pitch(v, p.lean), p.side);

  const neck = body([0, 568, -6]);
  const head = (v: V): V =>
    add(turn(roll(pitch(add(v, [0, 580, -6], -1), p.nod), p.tilt)), body([0, 580, -6]));

  const arm = (way: number, f: number, a: number, e: number, i: number) => {
    const shoulder = body([way * 62, 538, -4]);
    const elbow = add(shoulder, turn(hang(f, a, way)), 132);
    const fore = turn(hang(f + e, a - i, way));
    const wrist = add(elbow, fore, 108);
    return { shoulder, elbow, wrist, bulge: add(elbow, fore, 30), tip: add(wrist, fore, 40) };
  };
  const leg = (way: number, h: number, o: number, k: number, toes: number) => {
    const hip: V = [way * 27, 358, 0];
    const knee = add(hip, hang(h, o, way), 168);
    const shin = hang(h - k, o * 0.4, way);
    const ankle = add(knee, shin, 156);
    const drop = toes * rad;
    const forward: V = [way * 0.22, -Math.sin(drop), Math.cos(drop)];
    const under: V = [0, -Math.cos(drop), -Math.sin(drop)];
    return {
      hip,
      knee,
      ankle,
      calf: add(add(knee, shin, 48), [0, 0, -7]),
      heel: add(add(ankle, under, 14), forward, -10),
      toe: add(add(ankle, under, 18), forward, 50),
    };
  };

  const al = arm(1, p.lf, p.la, p.le, p.li);
  const ar = arm(-1, p.rf, p.ra, p.re, p.ri);
  const ll = leg(1, p.lh, p.lo, p.lk, p.lt);
  const lr = leg(-1, p.rh, p.ro, p.rk, p.rt);

  // The lower foot carries the weight: it stays on the floor and the body turns above it.
  const wl = Math.exp((lr.ankle[1] - ll.ankle[1]) / 9);
  const foot = mix(lr.ankle, ll.ankle, wl / (1 + wl));
  const low = Math.min(ll.ankle[1], lr.ankle[1]) - 27;
  const cy = Math.cos(p.yaw * rad);
  const sy = Math.sin(p.yaw * rad);
  const flat = (v: V): [number, number] => {
    const x = v[0] - foot[0] * 0.5;
    const z = v[2] - foot[2];
    return [VIEW.cx + p.shift + x * cy + z * sy, VIEW.floor - (v[1] - low)];
  };
  const ball = (v: V, r: number): Ball => {
    const [x, y] = flat(v);
    return [x, y, r];
  };

  const armChain = (a: typeof al) =>
    soften([
      ball(a.shoulder, 23),
      ball(mix(a.shoulder, a.elbow, 0.45), 18),
      ball(a.elbow, 13.5),
      ball(a.bulge, 14.5),
      ball(a.wrist, 8.5),
      ball(mix(a.wrist, a.tip, 0.45), 10.5),
      ball(a.tip, 6.5),
    ]);
  const legChain = (l: typeof ll) => [
    ...soften([
      ball(l.hip, 35),
      ball(mix(l.hip, l.knee, 0.45), 28),
      ball(l.knee, 19),
      ball(l.calf, 20.5),
      ball(l.ankle, 11),
    ]),
    ball(l.heel, 12),
    ball(l.toe, 8),
  ];
  const flank = (way: number) =>
    soften([
      ball(body([way * 42, 528, -6]), 28),
      ball(body([way * 30, 500, 2]), 37),
      ball(body([way * 21, 436, 7]), 33),
      ball([way * 25, 376, -5], 37),
      ball([way * 25, 350, -14], 34),
    ]);

  return {
    limbs: [
      [...flank(-1), ball([0, 364, -6], 37), ...flank(1).reverse()],
      [
        ball(body([0, 480, 2]), 36),
        ball(body([0, 536, -5]), 30),
        ball(neck, 18),
        ball(head([0, 604, 2]), 17.5),
      ],
      [ball(head([0, 622, 6]), 28), ball(head([0, 642, 2]), 34)],
      [ball(al.shoulder, 19), ball(body([0, 562, -6]), 17), ball(ar.shoulder, 19)],
      armChain(al),
      armChain(ar),
      legChain(ll),
      legChain(lr),
    ],
    dots: {
      neck: flat(mix(neck, head([0, 604, -2]), 0.35)),
      shoulder: flat(al.shoulder),
      elbow: flat(ar.elbow),
      back: flat(body([0, 424, -16])),
      wrist: flat(al.wrist),
      hip: flat([-40, 352, 0]),
      knee: flat(ll.knee),
      ankle: flat(lr.ankle),
    },
  };
}

const CELL = 5;
const COLS = VIEW.w / CELL + 1;
const ROWS = VIEW.h / CELL + 1;
const FAR = 60;
/** How softly limbs melt into each other where they meet. */
const MELT = 15;
const REACH = MELT + CELL * 2;

const field = new Float32Array(COLS * ROWS);
const limbField = new Float32Array(COLS * ROWS);

// Marching squares, always walking with the body on the right hand. Edges: 0 top, 1 right, 2 bottom, 3 left.
const WALK: number[][] = [
  [],
  [0, 3],
  [1, 0],
  [1, 3],
  [2, 1],
  [0, 3, 2, 1],
  [2, 0],
  [2, 3],
  [3, 2],
  [0, 2],
  [1, 0, 3, 2],
  [1, 2],
  [3, 1],
  [0, 1],
  [3, 0],
  [],
];

const at = (list: Float32Array, i: number) => list[i] as number;

/** The outline around all limbs as one path, with rounded inner corners. */
export function outline(limbs: Ball[][]): string {
  field.fill(FAR);
  for (const limb of limbs) {
    let x0 = COLS;
    let x1 = 0;
    let y0 = ROWS;
    let y1 = 0;
    for (const [x, y, r] of limb) {
      x0 = Math.min(x0, Math.floor((x - r - REACH) / CELL));
      x1 = Math.max(x1, Math.ceil((x + r + REACH) / CELL));
      y0 = Math.min(y0, Math.floor((y - r - REACH) / CELL));
      y1 = Math.max(y1, Math.ceil((y + r + REACH) / CELL));
    }
    x0 = Math.max(0, x0);
    y0 = Math.max(0, y0);
    x1 = Math.min(COLS - 1, x1);
    y1 = Math.min(ROWS - 1, y1);
    for (let j = y0; j <= y1; j++) limbField.fill(FAR, j * COLS + x0, j * COLS + x1 + 1);

    for (let n = 1; n < limb.length; n++) {
      const [ax, ay, ar] = limb[n - 1] as Ball;
      const [bx, by, br] = limb[n] as Ball;
      const dx = bx - ax;
      const dy = by - ay;
      const len = dx * dx + dy * dy || 1;
      const m = Math.max(ar, br) + REACH;
      const i0 = Math.max(x0, Math.floor((Math.min(ax, bx) - m) / CELL));
      const i1 = Math.min(x1, Math.ceil((Math.max(ax, bx) + m) / CELL));
      const j0 = Math.max(y0, Math.floor((Math.min(ay, by) - m) / CELL));
      const j1 = Math.min(y1, Math.ceil((Math.max(ay, by) + m) / CELL));
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const px = i * CELL - ax;
          const py = j * CELL - ay;
          const t = Math.min(1, Math.max(0, (px * dx + py * dy) / len));
          const d = Math.hypot(px - dx * t, py - dy * t) - ar - (br - ar) * t;
          const k = j * COLS + i;
          if (d < at(limbField, k)) limbField[k] = d;
        }
      }
    }
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const k = j * COLS + i;
        const a = at(field, k);
        const b = at(limbField, k);
        const h = Math.max(MELT - Math.abs(a - b), 0) / MELT;
        field[k] = Math.min(a, b) - h * h * MELT * 0.25;
      }
    }
  }

  // Nothing may touch the edge of the grid, or the outline would not close.
  for (let i = 0; i < COLS; i++) field[i] = field[(ROWS - 1) * COLS + i] = FAR;
  for (let j = 0; j < ROWS; j++) field[j * COLS] = field[(j + 1) * COLS - 1] = FAR;

  const next = new Map<number, number>();
  for (let j = 0; j < ROWS - 1; j++) {
    for (let i = 0; i < COLS - 1; i++) {
      const k = j * COLS + i;
      const which =
        (at(field, k) < 0 ? 1 : 0) +
        (at(field, k + 1) < 0 ? 2 : 0) +
        (at(field, k + COLS + 1) < 0 ? 4 : 0) +
        (at(field, k + COLS) < 0 ? 8 : 0);
      const walk = WALK[which] as number[];
      const edges = [k * 2, (k + 1) * 2 + 1, (k + COLS) * 2, k * 2 + 1];
      for (let n = 0; n < walk.length; n += 2)
        next.set(edges[walk[n] as number] as number, edges[walk[n + 1] as number] as number);
    }
  }

  const spot = (edge: number): [number, number] => {
    const k = edge >> 1;
    const down = edge & 1;
    const a = at(field, k);
    const b = at(field, down ? k + COLS : k + 1);
    const t = a / (a - b || 1);
    const i = k % COLS;
    const j = (k - i) / COLS;
    return [(i + (down ? 0 : t)) * CELL, (j + (down ? t : 0)) * CELL];
  };

  let path = "";
  while (next.size) {
    const loop: [number, number][] = [];
    let edge = next.keys().next().value as number;
    while (next.has(edge)) {
      // Points that nearly touch would show as tiny steps in the curve.
      const point = spot(edge);
      const before = loop[loop.length - 1];
      if (!before || Math.hypot(point[0] - before[0], point[1] - before[1]) > 3.4) loop.push(point);
      const to = next.get(edge) as number;
      next.delete(edge);
      edge = to;
    }
    // A crumb smaller than this is noise between two limbs, not a shape.
    if (loop.length < 8) continue;
    const middle = (n: number) => {
      const a = loop[n % loop.length] as [number, number];
      const b = loop[(n + 1) % loop.length] as [number, number];
      return `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
    };
    path += `M${middle(0)}`;
    for (let n = 1; n <= loop.length; n++) {
      const [x, y] = loop[n % loop.length] as [number, number];
      path += `Q${x.toFixed(1)} ${y.toFixed(1)} ${middle(n)}`;
    }
    path += "Z";
  }
  return path;
}
