/*
 * A small rigid body world: one ball, nine turned pins, a raised lane with a gutter on both sides
 * and a pit behind it. Metres, kilograms, seconds. Contacts are solved with sequential impulses in
 * steps of a 480th of a second, which is what keeps a wobbling pin honest.
 */

export const BALL = 0.115;
export const LANE = { half: 0.66, back: -1, gutter: 0.3, sink: -0.13, pit: -0.5, wall: -2 };
export const START = 4.4;
/** Where the pins stand: a square on its corner, the king in the middle. */
export const SPOTS = [
  [0, 0.44],
  [-0.22, 0.22],
  [0.22, 0.22],
  [-0.44, 0],
  [0, 0],
  [0.44, 0],
  [-0.22, -0.22],
  [0.22, -0.22],
  [0, -0.44],
] as const;

/** Half the outline of a pin, from foot to top: height and radius. */
const knots = [
  [0, 0.033],
  [0.008, 0.039],
  [0.06, 0.051],
  [0.115, 0.0635],
  [0.16, 0.067],
  [0.21, 0.0595],
  [0.262, 0.041],
  [0.305, 0.0275],
  [0.34, 0.0265],
  [0.372, 0.0345],
  [0.405, 0.0405],
  [0.436, 0.034],
  [0.454, 0.018],
  [0.46, 0],
] as const;
export const TALL = 0.46;

/** The same outline with more points, on a smooth curve through the knots. */
export function outline(per: number) {
  const out: [number, number][] = [];
  for (let i = 0; i < knots.length - 1; i++) {
    const [a, b] = [knots[i], knots[i + 1]];
    const before = knots[Math.max(0, i - 1)];
    const after = knots[Math.min(knots.length - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const at = (n: 0 | 1) => {
        const [p, q, r, s] = [before[n], a[n], b[n], after[n]];
        return (
          0.5 *
          (2 * q +
            (r - p) * t +
            (2 * p - 5 * q + 4 * r - s) * t * t +
            (3 * q - p - 3 * r + s) * t ** 3)
        );
      };
      out.push(i === 0 ? [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] : [at(0), at(1)]);
    }
  }
  out.push([TALL, 0]);
  return out;
}

const shape = outline(2);
/* Mass, centre and inertia of a solid turned body, added up in thin discs. */
const PIN = (() => {
  const n = 400;
  const fine = outline(12);
  const radius = (y: number) => {
    const i = fine.findIndex((p) => p[0] >= y);
    if (i <= 0) return fine[0][1];
    const [a, b] = [fine[i - 1], fine[i]];
    return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0] || 1);
  };
  let volume = 0;
  let moment = 0;
  const discs = Array.from({ length: n }, (_, i) => {
    const y = ((i + 0.5) / n) * TALL;
    const r = radius(y);
    const v = Math.PI * r * r * (TALL / n);
    volume += v;
    moment += v * y;
    return { y, r, v };
  });
  const mid = moment / volume;
  const mass = 1.7;
  let long = 0;
  let cross = 0;
  for (const { y, r, v } of discs) {
    const m = (v / volume) * mass;
    long += (m * r * r) / 2;
    cross += (m * r * r) / 4 + m * (y - mid) ** 2;
  }
  return { mass, mid, long, cross };
})();
export const MID = PIN.mid;

/* Balls inside the pin, for touching the ground, the sides and other pins. */
const beads = [
  [0.045, 0.045],
  [0.1, 0.058],
  [0.16, 0.067],
  [0.215, 0.056],
  [0.27, 0.0375],
  [0.325, 0.0265],
  [0.405, 0.0405],
  [0.42, 0.04],
].map(([y, r]) => [y - MID, r]);
const RIM = 12;
const rim = Array.from({ length: RIM }, (_, i) => {
  const a = (i / RIM) * Math.PI * 2;
  return [Math.cos(a) * 0.036, -MID, Math.sin(a) * 0.036];
});

type V = [number, number, number];
export type Body = {
  p: V;
  q: [number, number, number, number];
  v: V;
  w: V;
  /** Rotation as a matrix, row by row. */
  r: number[];
  mass: number;
  long: number;
  cross: number;
  awake: boolean;
  calm: number;
  ball: boolean;
  gone: boolean;
};
type Contact = {
  a: Body;
  b: Body | null;
  n: V;
  s: V;
  t: V;
  ra: V;
  rb: V;
  want: number;
  mu: number;
  mn: number;
  ms: number;
  mt: number;
  jn: number;
  js: number;
  jt: number;
};
export type Knock = { force: number; x: number; kind: "pin" | "ball" | "lane" };

const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

function turnMatrix(b: Body) {
  const [x, y, z, w] = b.q;
  const r = b.r;
  r[0] = 1 - 2 * (y * y + z * z);
  r[1] = 2 * (x * y - w * z);
  r[2] = 2 * (x * z + w * y);
  r[3] = 2 * (x * y + w * z);
  r[4] = 1 - 2 * (x * x + z * z);
  r[5] = 2 * (y * z - w * x);
  r[6] = 2 * (x * z - w * y);
  r[7] = 2 * (y * z + w * x);
  r[8] = 1 - 2 * (x * x + y * y);
}
const out = (r: number[], v: ArrayLike<number>): V => [
  r[0] * v[0] + r[1] * v[1] + r[2] * v[2],
  r[3] * v[0] + r[4] * v[1] + r[5] * v[2],
  r[6] * v[0] + r[7] * v[1] + r[8] * v[2],
];
/** One over the inertia, applied to a vector: long axis one value, across it another. */
function ease(b: Body, v: V): V {
  const axis: V = [b.r[1], b.r[4], b.r[7]];
  const along = dot(axis, v);
  const k = along * (1 / b.long - 1 / b.cross);
  return [v[0] / b.cross + axis[0] * k, v[1] / b.cross + axis[1] * k, v[2] / b.cross + axis[2] * k];
}

const body = (p: V, ball: boolean): Body => ({
  p,
  q: [0, 0, 0, 1],
  v: [0, 0, 0],
  w: [0, 0, 0],
  r: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  mass: ball ? 3.4 : PIN.mass,
  long: ball ? 0.4 * 3.4 * BALL * BALL : PIN.long,
  cross: ball ? 0.4 * 3.4 * BALL * BALL : PIN.cross,
  awake: false,
  calm: 0,
  ball,
  gone: false,
});

/** Leaning angle of a pin in radians: 0 stands, more than half pi hangs head down. */
export const tilt = (b: Body) => Math.acos(Math.max(-1, Math.min(1, b.r[4])));
export const onLane = (b: Body) =>
  Math.abs(b.p[0]) < LANE.half + 0.02 && b.p[2] > LANE.back - 0.02 && b.p[1] > 0;
export const standing = (b: Body) => !b.gone && onLane(b) && tilt(b) < 0.5 && b.p[1] > MID * 0.8;

export type Throw = {
  /** Where the ball starts, and how far sideways it is meant to be when it gets there. */
  x: number;
  aim: number;
  /** -1 bends to the left, 1 to the right. */
  spin: number;
  /** Metres a second. */
  speed: number;
};
export type World = ReturnType<typeof makeWorld>;
const STEP = 1 / 480;

export function makeWorld() {
  const ball = body([0, BALL, START], true);
  const pins = SPOTS.map(([x, z]) => body([x, MID, z], false));
  const all = [ball, ...pins];
  let contacts: Contact[] = [];
  let knocks: Knock[] = [];
  let left = 0;

  /** Speed of a point of a body. */
  const speedAt = (b: Body, r: V): V => {
    const c = cross(b.w, r);
    return [b.v[0] + c[0], b.v[1] + c[1], b.v[2] + c[2]];
  };
  const push = (b: Body, r: V, d: V, j: number) => {
    const k = j / b.mass;
    b.v[0] += d[0] * k;
    b.v[1] += d[1] * k;
    b.v[2] += d[2] * k;
    const t = ease(b, cross(r, d));
    b.w[0] += t[0] * j;
    b.w[1] += t[1] * j;
    b.w[2] += t[2] * j;
  };
  const give = (b: Body, r: V, d: V) => {
    const c = cross(r, d);
    return 1 / b.mass + dot(ease(b, c), c);
  };

  const touch = (
    a: Body,
    b: Body | null,
    at: V,
    n: V,
    deep: number,
    bounce: number,
    mu: number,
  ) => {
    const ra: V = [at[0] - a.p[0], at[1] - a.p[1], at[2] - a.p[2]];
    const rb: V = b ? [at[0] - b.p[0], at[1] - b.p[1], at[2] - b.p[2]] : [0, 0, 0];
    const va = speedAt(a, ra);
    const vb = b ? speedAt(b, rb) : [0, 0, 0];
    const close = dot([va[0] - vb[0], va[1] - vb[1], va[2] - vb[2]], n);
    if (b && !(a.awake && b.awake)) {
      if (close > -0.03) return;
      a.awake = b.awake = true;
      a.calm = b.calm = 0;
    }
    const s: V = Math.abs(n[1]) > 0.7 ? [1, 0, 0] : [0, 1, 0];
    const k = dot(s, n);
    for (let i = 0; i < 3; i++) s[i] -= n[i] * k;
    const len = Math.hypot(...s);
    for (let i = 0; i < 3; i++) s[i] /= len;
    const t = cross(n, s);
    const whole = (d: V) => 1 / (give(a, ra, d) + (b ? give(b, rb, d) : 0));
    const back = Math.min(0.45, Math.max(0, deep - 0.0004) * 40);
    contacts.push({
      a,
      b,
      n,
      s,
      t,
      ra,
      rb,
      want: Math.max(close < -0.25 ? -close * bounce : 0, back),
      mu,
      mn: whole(n),
      ms: whole(s),
      mt: whole(t),
      jn: 0,
      js: 0,
      jt: 0,
    });
    if (close < -0.35)
      knocks.push({
        force: Math.min(1, -close / 5),
        x: at[0],
        kind: b ? (a.ball || b.ball ? "ball" : "pin") : "lane",
      });
  };

  /** A sphere, or with r = 0 a point, against everything that never moves. */
  const ground = (a: Body, c: V, r: number, bounce: number, mu: number) => {
    const { half, back, gutter, sink, pit, wall } = LANE;
    const [x, y, z] = c;
    const [qx, qy, qz] = [Math.max(-half, Math.min(half, x)), Math.min(0, y), Math.max(back, z)];
    const [dx, dy, dz] = [x - qx, y - qy, z - qz];
    const d = Math.hypot(dx, dy, dz);
    if (d > 1e-7) {
      if (d < r) touch(a, null, [qx, qy, qz], [dx / d, dy / d, dz / d], r - d, bounce, mu);
    } else {
      const top = -y;
      const side = half - Math.abs(x);
      const end = z - back;
      if (top <= side && top <= end) touch(a, null, [x, 0, z], [0, 1, 0], r + top, bounce, mu);
      else if (side < end) touch(a, null, c, [Math.sign(x), 0, 0], r + side, bounce, mu);
      else touch(a, null, c, [0, 0, -1], r + end, bounce, mu);
    }
    const low = z < back ? pit : sink;
    if (y - r < low) touch(a, null, [x, low, z], [0, 1, 0], low - y + r, 0.15, mu);
    const edge = half + gutter;
    if (Math.abs(x) + r > edge && y < 0.02)
      touch(
        a,
        null,
        [Math.sign(x) * edge, y, z],
        [-Math.sign(x), 0, 0],
        Math.abs(x) + r - edge,
        0.2,
        0.2,
      );
    if (z - r < wall) touch(a, null, [x, y, wall], [0, 0, 1], wall - z + r, 0.08, 0.5);
  };

  /** A sphere against the turned outline of a pin. */
  const sphereOnPin = (a: Body, c: V, r: number, b: Body, bounce: number, mu: number) => {
    const m = b.r;
    const d: V = [c[0] - b.p[0], c[1] - b.p[1], c[2] - b.p[2]];
    const lx = m[0] * d[0] + m[3] * d[1] + m[6] * d[2];
    const ly = m[1] * d[0] + m[4] * d[1] + m[7] * d[2];
    const lz = m[2] * d[0] + m[5] * d[1] + m[8] * d[2];
    const h = ly + MID;
    if (h < -r || h > TALL + r) return;
    const w = Math.hypot(lx, lz);
    if (w > 0.07 + r) return;
    let best = 9;
    let bw = 0;
    let bh = 0;
    for (let i = 0; i < shape.length - 1; i++) {
      const [h0, r0] = shape[i];
      const [h1, r1] = shape[i + 1];
      const [eh, er] = [h1 - h0, r1 - r0];
      const t = Math.max(0, Math.min(1, ((h - h0) * eh + (w - r0) * er) / (eh * eh + er * er)));
      const [ph, pr] = [h0 + eh * t, r0 + er * t];
      const far = Math.hypot(h - ph, w - pr);
      if (far < best) {
        best = far;
        bh = ph;
        bw = pr;
      }
    }
    if (best >= r || best < 1e-6) return;
    const [ux, uz] = w > 1e-6 ? [lx / w, lz / w] : [1, 0];
    const n = out(m, [(ux * (w - bw)) / best, (h - bh) / best, (uz * (w - bw)) / best]);
    const at = out(m, [ux * bw, bh - MID, uz * bw]);
    touch(a, b, [at[0] + b.p[0], at[1] + b.p[1], at[2] + b.p[2]], n, r - best, bounce, mu);
  };

  const beadAt = (b: Body, i: number): V => {
    const y = beads[i][0];
    return [b.p[0] + b.r[1] * y, b.p[1] + b.r[4] * y, b.p[2] + b.r[7] * y];
  };

  const solve = () => {
    for (let pass = 0; pass < 6; pass++)
      for (const c of contacts) {
        const go = (d: V) => {
          const va = speedAt(c.a, c.ra);
          const s = dot(va, d);
          return c.b ? s - dot(speedAt(c.b, c.rb), d) : s;
        };
        const hit = (d: V, j: number) => {
          push(c.a, c.ra, d, j);
          if (c.b) push(c.b, c.rb, d, -j);
        };
        const jn = Math.max(0, c.jn + (c.want - go(c.n)) * c.mn);
        hit(c.n, jn - c.jn);
        c.jn = jn;
        const most = c.mu * jn;
        const js = Math.max(-most, Math.min(most, c.js - go(c.s) * c.ms));
        hit(c.s, js - c.js);
        c.js = js;
        const jt = Math.max(-most, Math.min(most, c.jt - go(c.t) * c.mt));
        hit(c.t, jt - c.jt);
        c.jt = jt;
      }
  };

  const step = (h: number) => {
    contacts = [];
    for (const b of all) {
      if (!b.awake || b.gone) continue;
      b.v[1] -= 9.81 * h;
      /* A pin on its side rolls to a stop sooner than one that still wobbles. */
      const spin = b.ball ? 0.02 : b.r[4] < 0.35 ? 1.6 : 0.35;
      for (let i = 0; i < 3; i++) b.w[i] *= 1 - spin * h;
    }
    if (ball.awake) ground(ball, ball.p, BALL, 0.2, 0.13);
    for (let i = 0; i < pins.length; i++) {
      const a = pins[i];
      if (a.gone) continue;
      if (a.awake) {
        for (const p of rim) {
          const o = out(a.r, p);
          if (a.p[1] + o[1] < 0.01 || !onLane(a))
            ground(a, [a.p[0] + o[0], a.p[1] + o[1], a.p[2] + o[2]], 0, 0.12, 0.34);
        }
        for (let k = 0; k < beads.length; k++) ground(a, beadAt(a, k), beads[k][1], 0.22, 0.34);
      }
      if ((ball.awake || a.awake) && Math.hypot(ball.p[0] - a.p[0], ball.p[2] - a.p[2]) < 0.46)
        sphereOnPin(ball, ball.p, BALL, a, 0.45, 0.16);
      for (let j = 0; j < pins.length; j++) {
        const b = pins[j];
        if (i === j || b.gone || !(a.awake || b.awake)) continue;
        const far = Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
        if (far > TALL * 1.3) continue;
        for (let k = 0; k < beads.length; k++)
          sphereOnPin(a, beadAt(a, k), beads[k][1], b, 0.5, 0.2);
      }
    }
    solve();
    for (const b of all) {
      if (!b.awake || b.gone) continue;
      for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * h;
      const [x, y, z, w] = b.q;
      const [a, c, d] = b.w;
      const k = h / 2;
      b.q = [
        x + k * (a * w + c * z - d * y),
        y + k * (c * w + d * x - a * z),
        z + k * (d * w + a * y - c * x),
        w - k * (a * x + c * y + d * z),
      ];
      const len = Math.hypot(...b.q);
      for (let i = 0; i < 4; i++) b.q[i] /= len;
      turnMatrix(b);
      const slow = Math.hypot(...b.v) < 0.035 && Math.hypot(...b.w) < 0.28;
      b.calm = slow ? b.calm + h : 0;
      if (b.calm > 0.4 && !b.ball) {
        b.awake = false;
        b.v = [0, 0, 0];
        b.w = [0, 0, 0];
      }
    }
  };

  return {
    ball,
    pins,
    /** Pins on their spots, or out of the game. */
    set(up: readonly boolean[]) {
      pins.forEach((b, i) => {
        Object.assign(b, body([SPOTS[i][0], MID, SPOTS[i][1]], false));
        b.gone = !up[i];
      });
    },
    rest(x = 0, z = START) {
      Object.assign(ball, body([x, BALL, z], true));
    },
    roll({ x, aim, spin, speed }: Throw, z = START) {
      this.rest(x, z);
      const len = Math.hypot(aim - x, z);
      const [dx, dz] = [(aim - x) / len, -z / len];
      ball.v = [dx * speed, 0, dz * speed];
      /* It leaves the hand sliding a little, and turning about the line it runs along. */
      const over = (speed / BALL) * 0.55;
      ball.w = [dz * over - dx * spin * 28, 0, -dx * over + dz * spin * 28];
      ball.awake = true;
      left = 0;
    },
    /** Runs on by some seconds and says what bumped into what. */
    run(time: number) {
      knocks = [];
      left += time;
      while (left >= STEP) {
        step(STEP);
        left -= STEP;
      }
      return knocks;
    },
    /** True when nothing on the lane can change any more. */
    still() {
      const done =
        ball.p[2] < LANE.back || (ball.p[1] < 0 && ball.p[2] < 1) || Math.hypot(...ball.v) < 0.12;
      const decided = (b: Body) => {
        const quick = Math.hypot(...b.v);
        return (b.r[4] < 0.2 && quick < 0.3) || (b.r[4] > 0.9992 && quick < 0.1);
      };
      return done && pins.every((b) => b.gone || !b.awake || b.p[1] < 0 || decided(b));
    },
  };
}

/** The line the ball would take if nothing stood in its way. */
export function path(t: Throw) {
  const w = makeWorld();
  w.set([]);
  w.roll(t);
  const points: [number, number][] = [[w.ball.p[0], w.ball.p[2]]];
  for (let i = 0; i < 150 && w.ball.p[2] > 0.2 && w.ball.p[1] > BALL * 0.9; i++) {
    w.run(1 / 60);
    points.push([w.ball.p[0], w.ball.p[2]]);
  }
  return points;
}
