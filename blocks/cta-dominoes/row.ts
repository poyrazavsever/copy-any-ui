/**
 * The row of dominoes: where each one stands and how it falls. No drawing in here.
 * Lengths are in heights of an ordinary piece. x runs right, y up, z away from the viewer.
 */

export type Piece = {
  /** Middle of the bottom edge it tips over. */
  x: number;
  y: number;
  z: number;
  /** Direction of the fall on the ground. */
  tx: number;
  tz: number;
  w: number;
  h: number;
  d: number;
  tone: "white" | "coral" | "lemon";
  pips: [number, number];
  next: number[];
  /** Free space to each of `next`. */
  gap: number[];
};

export type Scene = {
  tall: boolean;
  /** Size of the drawing, and the point of it that shows the origin. */
  box: [number, number];
  at: [number, number];
  /** Pixels per unit at the origin, tilt of the camera, distance of the camera. */
  px: number;
  tilt: number;
  far: number;
  /** The raised floor: x0, z0, x1, z1. */
  floor: [number, number, number, number];
  step: number;
  pieces: Piece[];
};

type Leg = { line: number } | { turn: number; r: number };

const D = 0.13;
const SPACE = 0.345;

/** Walks along lines and bends and says where you are after s. */
function walk(x: number, z: number, legs: Leg[]) {
  const parts: { from: number; len: number; at: (s: number) => [number, number, number] }[] = [];
  let a = Math.PI / 2;
  let from = 0;
  for (const leg of legs) {
    const [x0, z0, a0] = [x, z, a];
    if ("line" in leg) {
      const at = (s: number): [number, number, number] => [
        x0 + Math.cos(a0) * s,
        z0 + Math.sin(a0) * s,
        a0,
      ];
      parts.push({ from, len: leg.line, at });
      [x, z, a] = at(leg.line);
      from += leg.line;
    } else {
      const { turn, r } = leg;
      const side = Math.sign(turn);
      const cx = x0 - Math.sin(a0) * r * side;
      const cz = z0 + Math.cos(a0) * r * side;
      const at = (s: number): [number, number, number] => {
        const b = a0 + (s / r) * side;
        return [cx + Math.sin(b) * r * side, cz - Math.cos(b) * r * side, b];
      };
      const len = Math.abs(turn) * r;
      parts.push({ from, len, at });
      [x, z, a] = at(len);
      from += len;
    }
  }
  return {
    length: from,
    at: (s: number) => {
      const p = parts.findLast((q) => s >= q.from) ?? parts[0];
      return p.at(s - p.from);
    },
  };
}

function lay(
  start: [number, number],
  legs: Leg[],
  split: [number, number],
  bow: number,
  rise: number,
  step: number,
  last: [number, number],
): Piece[] {
  const path = walk(start[0], start[1], legs);
  const out: Piece[] = [];
  const add = (s: number, side: number, over: Partial<Piece> = {}) => {
    const [x, z, a] = path.at(s);
    const u = (s - split[0]) / (split[1] - split[0]);
    const out2 = side ? side * (0.3 + bow * Math.sin(Math.PI * u) ** 1.4) : 0;
    const lean = side
      ? Math.atan(
          (side * bow * 1.4 * Math.PI * Math.sin(Math.PI * u) ** 0.4 * Math.cos(Math.PI * u)) /
            (split[1] - split[0]),
        )
      : 0;
    const k = out.length;
    out.push({
      x: x - Math.sin(a) * out2,
      y: s > rise ? step : 0,
      z: z + Math.cos(a) * out2,
      tx: Math.cos(a + lean),
      tz: Math.sin(a + lean),
      w: 0.52,
      h: 1,
      d: D,
      tone: "white",
      pips: [((k * 5) % 3) + 1, (k * 7 + 2) % 4],
      next: [],
      gap: [],
      ...over,
    });
    return k;
  };
  const link = (a: number, b: number) => out[a].next.push(b);

  let prev = add(0, 0, { w: 1.95, h: 1.12, d: 0.2, tone: "coral", pips: [0, 0] });
  let s = 0.52;
  for (; s < split[0] - SPACE * 0.6; s += SPACE) {
    const k = add(s, 0);
    link(prev, k);
    prev = k;
  }
  // One wide piece pushes two rows, and one wide piece is pushed by both.
  const fork = add(s, 0, { w: 1.12 });
  link(prev, fork);
  const n = Math.round(((split[1] - split[0]) * 1.12) / SPACE);
  let left = fork;
  let right = fork;
  const span = split[1] - s;
  for (let i = 1; i < n; i++) {
    const at = s + (span * i) / n;
    const l = add(at, 1, { tone: "coral" });
    link(left, l);
    left = l;
    const r = add(at, -1);
    link(right, r);
    right = r;
  }
  prev = add(split[1], 0, { w: 1.12 });
  link(left, prev);
  link(right, prev);
  for (s = split[1] + SPACE; s < path.length - 0.05; s += SPACE) {
    const k = add(s, 0);
    link(prev, k);
    prev = k;
  }
  link(
    prev,
    add(path.length + 0.16, 0, { w: last[0], h: last[1], d: 0.18, tone: "lemon", pips: [3, 2] }),
  );

  for (const p of out)
    p.gap = p.next.map((k) => {
      const q = out[k];
      const reach = (q.x - p.x) * p.tx + (q.z - p.z) * p.tz;
      return Math.max(0.05, reach - q.d);
    });
  return out;
}

const right = -Math.PI / 2;

export const wide: Scene = {
  tall: false,
  box: [1440, 860],
  at: [720, 586],
  px: 78,
  tilt: 0.62,
  far: 27,
  floor: [2.75, -4.7, 8.1, 5.3],
  step: 0.3,
  pieces: lay(
    [-6.15, -3.75],
    [
      { line: 6.1 },
      { turn: right, r: 1.5 },
      { line: 8.75 },
      { turn: right, r: 1.5 },
      { line: 3.1 },
    ],
    [9.4, 14.2],
    0.85,
    15.85,
    0.3,
    [2.9, 2.3],
  ),
};

export const tall: Scene = {
  tall: true,
  box: [390, 536],
  at: [199, 268],
  px: 41,
  tilt: 0.72,
  far: 30,
  floor: [0.35, -8.4, 4.35, 9.2],
  step: 0.3,
  pieces: lay(
    [-2.75, -7.1],
    [
      { line: 13.2 },
      { turn: right, r: 1.3 },
      { line: 2.4 },
      { turn: right, r: 1.3 },
      { line: 7.6 },
    ],
    [3.4, 9.2],
    0.8,
    16.6,
    0.3,
    [2.9, 2.5],
  ),
};

/* ---------- falling ---------- */

const G = 42;
const FLAT = Math.PI / 2;

export type Fall = {
  angle: Float64Array;
  speed: Float64Array;
  /** Seconds until this piece stands up again; NaN while it is free. */
  lift: Float64Array;
};

export const standing = (n: number): Fall => ({
  angle: new Float64Array(n),
  speed: new Float64Array(n),
  lift: new Float64Array(n).fill(Number.NaN),
});

/** The furthest a piece can lean when the one in front of it leans by `b`. */
const limit = (p: Piece, gap: number, d: number, b: number) =>
  b + Math.asin(Math.max(-1, Math.min(1, ((gap + d) * Math.cos(b) - d) / p.h)));

export function advance(pieces: Piece[], f: Fall, dt: number): boolean {
  const { angle, speed, lift } = f;
  let moving = false;
  for (let i = pieces.length - 1; i >= 0; i--) {
    const p = pieces[i];
    if (!Number.isNaN(lift[i])) {
      lift[i] -= dt;
      moving = true;
      if (lift[i] > 0) continue;
      // Standing up: pulled upright, rocks once on its foot.
      speed[i] += (-190 * angle[i] - 17 * speed[i]) * dt;
      angle[i] += speed[i] * dt;
      if (Math.abs(angle[i]) < 0.002 && Math.abs(speed[i]) < 0.03) {
        angle[i] = 0;
        speed[i] = 0;
        lift[i] = Number.NaN;
      }
      continue;
    }
    if (angle[i] === 0 && speed[i] === 0) continue;
    // Tall pieces fall more slowly.
    speed[i] += ((G * Math.sin(Math.max(0.02, angle[i]))) / p.h) * dt;
    let to = angle[i] + speed[i] * dt;
    if (to >= FLAT) {
      to = FLAT;
      speed[i] = speed[i] > 1.4 && !p.next.length ? -speed[i] * 0.16 : 0;
    }
    p.next.forEach((k, j) => {
      const q = pieces[k];
      const most = limit(p, p.gap[j], q.d, Math.max(0, angle[k]));
      if (to <= most) return;
      // Contact: the one in front takes over the speed of the edge that hits it.
      if (Number.isNaN(lift[k]) && angle[k] < FLAT) {
        const push = (speed[i] * p.h * 0.92) / Math.max(1, q.h * q.h * 0.62);
        if (speed[k] < push && angle[k] < FLAT - 0.02) speed[k] = push;
        speed[i] *= 0.9;
      } else speed[i] = 0;
      to = most;
    });
    if (Math.abs(to - angle[i]) > 0.0001) moving = true;
    else if (Math.abs(speed[i]) > 0.5) speed[i] *= 0.9;
    angle[i] = Math.max(0.0001, to);
  }
  return moving;
}

export function push(f: Fall, i: number, speed = 2.2) {
  // Pushed while they are standing up: whatever still leans falls back.
  f.lift.fill(Number.NaN);
  if (f.angle[i] > 0.2) return;
  f.speed[i] = Math.max(f.speed[i], speed);
}

/** Everything stands up again, last piece first. */
export function raise(f: Fall, each = 0.013) {
  const n = f.angle.length;
  for (let i = 0; i < n; i++) {
    f.speed[i] = 0;
    f.lift[i] = (n - 1 - i) * each;
  }
}
