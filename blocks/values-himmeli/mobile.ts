/*
 * A mobile of straw octahedra. Every piece hangs on a thread of its own from a corner of another
 * one: it swings like a pendulum, turns on its thread like a torsion spring, and pulls back at what
 * it hangs from. So a push on one piece reaches all the others. One unit is about a hand.
 */

export type V = [number, number, number];
type Shape = { wide: number; tall: number; straw: number };
type Piece = Shape & {
  parent: number;
  /** Where on the parent it hangs, seen from the parent's top corner. */
  from: V;
  thread: number;
  /** Stiffness of the thread against twisting. */
  twist: number;
  /** Index of the value it stands for, or -1. */
  value: number;
};

const big: Shape = { wide: 1.5, tall: 1.62, straw: 0.03 };
const middle: Shape = { wide: 0.66, tall: 0.74, straw: 0.0215 };
const inner: Shape = { wide: 0.78, tall: 0.86, straw: 0.0195 };
const small: Shape = { wide: 0.31, tall: 0.35, straw: 0.0145 };

/** The corners of a piece, from its top one: top, four round the waist, bottom. */
const corners = ({ wide, tall }: Shape): V[] => [
  [0, 0, 0],
  [0, -tall, wide],
  [wide, -tall, 0],
  [0, -tall, -wide],
  [-wide, -tall, 0],
  [0, -2 * tall, 0],
];
const EDGES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 1],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
] as const;

export const pieces: Piece[] = (() => {
  const list: Piece[] = [
    { ...big, parent: -1, from: [0, 0, 0], thread: 0, twist: 0.5, value: -1 },
    { ...inner, parent: 0, from: [0, 0, 0], thread: 0.72, twist: 0.7, value: -1 },
  ];
  const c = corners(big);
  for (let i = 0; i < 4; i++)
    list.push({ ...middle, parent: 0, from: c[i + 1], thread: 0.34, twist: 1.1, value: i });
  list.push({
    ...middle,
    wide: 0.74,
    tall: 0.83,
    parent: 0,
    from: c[5],
    thread: 0.3,
    twist: 0.9,
    value: 4,
  });
  for (let p = 1; p < 7; p++) {
    const { tall } = list[p];
    list.push({
      ...small,
      parent: p,
      from: [0, 0, 0],
      thread: tall - small.tall,
      twist: 1.6,
      value: -1,
    });
  }
  return list;
})();

type State = {
  /** Direction from the hanging point down to the middle of the piece, and its last one. */
  hang: V;
  before: V;
  yaw: number;
  spin: number;
  top: V;
  at: V;
  turn: number[];
};
/** One straw or one stretch of thread, ready to be drawn. */
export type Line = { a: V; b: V; r: number; kind: "straw" | "thread" | "knot"; value: number };

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit = (a: V): V => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const apply = (m: number[], v: V): V => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
/** Turns by yaw, then leans so that "down" becomes the direction it hangs in. */
function frame(hang: V, yaw: number): number[] {
  const y: V = [-hang[0], -hang[1], -hang[2]];
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const x0: V = [c, 0, -s];
  const k = x0[0] * y[0] + x0[1] * y[1] + x0[2] * y[2];
  const x = unit(add(x0, y, -k));
  const z: V = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
  return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
}

const GRAVITY = 9;
const STEP = 1 / 120;
/** Seen a little from the side, a corner in front does not hide the thread it hangs on. */
const FRONT = 0.42;
/** The yaw that brings the corner of a value to the front, near the current one. */
export const facing = (value: number, near: number) => {
  if (value < 0 || value > 3) return near;
  const turn = Math.PI * 2;
  const goal = FRONT - (value * Math.PI) / 2;
  return goal + Math.round((near - goal) / turn) * turn;
};

export type Mobile = ReturnType<typeof makeMobile>;

export function makeMobile(chosen: number) {
  let picked = chosen;
  let goal = facing(chosen, FRONT);
  let time = 0;
  /** Moving air. It dies down when nobody touches anything. */
  let air = 0;
  let left = 0;
  const pushes: V[] = pieces.map(() => [0, 0, 0]);
  const load = (i: number) => {
    const p = pieces[i];
    return p.value < 0 ? 0 : p.value === picked ? 2.1 : 1;
  };

  const states: State[] = pieces.map((_, i) => ({
    hang: [0, -1, 0],
    before: [0, -1, 0],
    yaw: i === 0 ? goal : goal + (i > 1 ? (i % 3) * 0.32 - 0.3 : 0.5),
    spin: 0,
    top: [0, 0, 0],
    at: [0, 0, 0],
    turn: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  }));
  const own = states.map((s) => s.yaw - goal);

  const settle = () => {
    states.forEach((s, i) => {
      const p = pieces[i];
      const parent = states[p.parent];
      s.at = parent ? add(parent.top, apply(parent.turn, p.from)) : [0, 0, 0];
      s.top = add(s.at, s.hang, p.thread);
      s.turn = frame(s.hang, s.yaw);
    });
  };

  const lean = () => {
    /* The heavier corner goes down, so the middle moves to the other side. */
    const pull: V = [0, 0, 0];
    for (let i = 2; i < 6; i++) {
      const arm = apply(states[0].turn, pieces[i].from);
      pull[0] -= arm[0] * load(i) * 0.95;
      pull[2] -= arm[2] * load(i) * 0.95;
    }
    for (let i = 1; i < 7; i++) {
      pull[0] += states[i].hang[0] * load(i) * 2.4;
      pull[2] += states[i].hang[2] * load(i) * 2.4;
    }
    return pull;
  };

  const step = () => {
    time += STEP;
    air *= 1 - STEP * 0.16;
    const pull = lean();
    states.forEach((s, i) => {
      const p = pieces[i];
      const parent = states[p.parent];
      const reach = p.thread + p.tall;
      const at = parent ? add(parent.top, apply(parent.turn, p.from)) : ([0, 0, 0] as V);
      /* The middle of the piece keeps its way while its hanging point moves off. */
      const drag = 1 - STEP * (i === 0 ? 0.75 : 0.55);
      const now = add(s.at, s.hang, reach);
      const old = add(s.at, s.before, reach);
      const moved: V = [0, 0, 0];
      const breeze = air * (i ? 0.5 : 0.22);
      const force: V = [
        pushes[i][0] + (i ? 0 : pull[0]) + breeze * Math.sin(time * 0.9 + i * 1.7),
        -GRAVITY * (i ? 1 : 1.25) + pushes[i][1],
        pushes[i][2] + (i ? 0 : pull[2]) + breeze * Math.cos(time * 0.7 + i * 2.3),
      ];
      /* What it hung from may have moved; the speed is that of the piece itself. */
      const velocity: V = [now[0] - old[0], now[1] - old[1], now[2] - old[2]];
      for (let k = 0; k < 3; k++) moved[k] = now[k] + velocity[k] * drag + force[k] * STEP * STEP;
      const next = unit(add(moved, at, -1));
      /* The old middle, seen from the new hanging point: that keeps the swing in it. */
      const back = add(now, at, -1);
      s.before = [back[0] / reach, back[1] / reach, back[2] / reach];
      s.hang = next;
      s.at = at;

      const rest = parent ? parent.yaw + own[i] : goal;
      const twist = -p.twist * (s.yaw - rest) * (i ? 1.6 : 1.5);
      const reaction =
        i === 0
          ? states.reduce(
              (t, c, j) => (j > 1 && j < 7 ? t + (c.yaw - s.yaw - own[j]) * 0.16 : t),
              0,
            )
          : 0;
      s.spin += (twist + reaction + air * 0.2 * Math.sin(time * 0.31 + i * 2)) * STEP;
      s.spin *= 1 - STEP * (i ? 0.42 : 1.05);
      if (i === 0) s.spin = Math.max(-1, Math.min(1, s.spin));
      s.yaw += s.spin * STEP;
      s.top = add(at, s.hang, p.thread);
      s.turn = frame(s.hang, s.yaw);
      pushes[i][0] *= 0.94;
      pushes[i][1] *= 0.94;
      pushes[i][2] *= 0.94;
    });
  };

  /* Let the weights find their places before the first picture. */
  const calm = (seconds: number) => {
    for (let i = 0; i < seconds / STEP; i++) {
      step();
      for (const s of states) {
        s.spin *= 0.985;
        for (let k = 0; k < 3; k++) s.before[k] += (s.hang[k] - s.before[k]) * 0.04;
      }
    }
  };
  settle();
  calm(8);

  return {
    states,
    calm,
    get value() {
      return picked;
    },
    choose(value: number) {
      picked = value;
      goal = facing(value, states[0].yaw);
      air = Math.max(air, 0.35);
    },
    /** A push against one piece, sideways and away. */
    push(i: number, force: V) {
      for (let k = 0; k < 3; k++)
        pushes[i][k] = Math.max(-26, Math.min(26, pushes[i][k] + force[k]));
      states[i].spin += (force[0] - force[2]) * 0.05;
      air = Math.max(air, 0.5);
    },
    breathe(force: number) {
      air = Math.max(air, force);
    },
    run(time: number) {
      left += time;
      while (left >= STEP) {
        step();
        left -= STEP;
      }
    },
    /** How much is going on. Near zero nothing can be seen to move. */
    unrest() {
      let most = air * 0.02;
      states.forEach((s, i) => {
        const fast = Math.hypot(s.hang[0] - s.before[0], s.hang[2] - s.before[2]) / STEP;
        most = Math.max(most, fast * (pieces[i].tall + pieces[i].thread), Math.abs(s.spin) * 0.4);
      });
      return most;
    },
    middle(i: number): V {
      return add(states[i].top, states[i].hang, pieces[i].tall);
    },
  };
}

/** Everything there is to draw, straws a little short so that the thread shows at the corners. */
export function linesOf(states: State[]): Line[] {
  const out: Line[] = [{ a: [0, 14, 0], b: [0, 0, 0], r: 0.011, kind: "thread", value: -1 }];
  states.forEach((s, i) => {
    const p = pieces[i];
    const value = p.value >= 0 ? p.value : p.parent > 1 ? pieces[p.parent].value : -1;
    const at = corners(p).map((c) => add(s.top, apply(s.turn, c)));
    if (p.thread) out.push({ a: s.at, b: s.top, r: 0.01, kind: "thread", value });
    for (const [m, n] of EDGES) {
      const d = unit(add(at[n], at[m], -1));
      const gap = p.straw * 1.35;
      const [from, to] = [add(at[m], d, gap), add(at[n], d, -gap)];
      out.push({ a: from, b: to, r: p.straw, kind: "straw", value });
      /* The thread that comes out of one straw and goes into the next. */
      const r = p.straw * 0.4;
      out.push({ a: at[m], b: add(from, d, 0.01), r, kind: "knot", value });
      out.push({ a: at[n], b: add(to, d, -0.01), r, kind: "knot", value });
    }
  });
  return out;
}
