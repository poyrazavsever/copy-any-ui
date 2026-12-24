import { ball, box, cone, drum, wedge } from "./solids";

/**
 * Ten solids that float around a card. Seven of them are the outside of one cube, two cells wide;
 * the three round ones end up in its hidden corner. World units: the window is ten high.
 */

export type Quat = [number, number, number, number];
type V = [number, number, number];
type Home = [x: number, y: number, z: number, size: number];

type Piece = {
  mesh: Float32Array;
  /** Rough radius at size one, for bumping into others and for shade. */
  round: number;
  wide: Home;
  tall: Home;
  turn: V;
  cell: V;
  /** Orientation inside the cube, as turns around x, y and z. */
  fit: V;
  /** Size in the cube, when it is not the whole cell. */
  packed?: number;
};

const R = 0.055;
const Q = Math.PI / 2;

export const makePieces = (): Piece[] => {
  const cube = box(1, 1, 1, R);
  const bar = box(2, 1, 1, R);
  const slab = box(1, 0.5, 1, R);
  const half = wedge(R);
  return [
    {
      mesh: cube,
      round: 0.66,
      wide: [2.75, 2.15, -1.9, 2.05],
      tall: [1.15, 3.3, -1.6, 1.5],
      turn: [0.5, 0.62, 0.2],
      cell: [0.5, 0.5, 0.5],
      fit: [0, 0, 0],
    },
    {
      mesh: half,
      round: 0.56,
      wide: [-1.35, -2.75, -1.7, 2.1],
      tall: [-1.2, -3.5, -1.5, 1.5],
      turn: [0.55, -0.6, 0.35],
      cell: [-0.5, 0.5, 0.5],
      fit: [0, 0, 0],
    },
    {
      mesh: bar,
      round: 0.8,
      wide: [-3.5, 0.55, -0.7, 0.86],
      tall: [-1.5, 3.1, -1.2, 0.66],
      turn: [0.45, 0.7, 0.62],
      cell: [0, -0.5, 0.5],
      fit: [0, 0, 0],
    },
    {
      mesh: drum(R),
      round: 0.6,
      wide: [2.95, -1.8, -0.9, 1.3],
      tall: [1.35, -3.3, -1, 0.9],
      turn: [0.75, 0.2, -0.55],
      cell: [-0.5, -0.5, -0.5],
      fit: [0, 0, 0],
      packed: 0.8,
    },
    {
      mesh: ball(),
      round: 0.5,
      wide: [4.45, 0.75, -0.5, 1.05],
      tall: [0.2, 4.35, -0.8, 0.62],
      turn: [0, 0, 0],
      cell: [-0.5, -0.5, -0.5],
      fit: [0, 0, 0],
      packed: 0.8,
    },
    {
      mesh: slab,
      round: 0.56,
      wide: [-2.35, 2.5, 0.8, 0.95],
      tall: [-0.55, 3.75, -0.6, 0.6],
      turn: [0.62, 0.7, 0.1],
      cell: [-0.5, 0.75, -0.5],
      fit: [0, 0, 0],
    },
    {
      mesh: cone(R * 1.4),
      round: 0.5,
      wide: [-2.75, -1.85, 0.9, 1.0],
      tall: [0.1, -4.3, -0.4, 0.62],
      turn: [0.35, 0.2, 0.42],
      cell: [-0.5, -0.5, -0.5],
      fit: [0, 0, 0],
      packed: 0.8,
    },
    {
      mesh: slab,
      round: 0.56,
      wide: [1.15, -3.75, -0.6, 0.6],
      tall: [-0.1, -3.25, -2, 0.6],
      turn: [0.5, -0.5, 0.5],
      cell: [-0.5, 0.25, -0.5],
      fit: [0, 0, 0],
    },
    {
      mesh: half,
      round: 0.56,
      wide: [4.5, -3.1, -0.4, 0.62],
      tall: [1.9, -4.35, -0.9, 0.5],
      turn: [0.7, 0.9, -0.3],
      cell: [-0.5, 0.5, 0.5],
      fit: [0, 0, Q * 2],
    },
    {
      mesh: bar,
      round: 0.8,
      wide: [-1.75, 3.75, -0.6, 0.42],
      tall: [2.0, 4.5, -0.9, 0.36],
      turn: [0.5, 0.5, -0.5],
      cell: [0.5, 0, -0.5],
      fit: [0, 0, Q],
    },
  ];
};

export const times = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

export const turned = ([x, y, z]: V): Quat => {
  const s = (n: number) => Math.sin(n / 2);
  const c = (n: number) => Math.cos(n / 2);
  return times(times([s(x), 0, 0, c(x)], [0, s(y), 0, c(y)]), [0, 0, s(z), c(z)]);
};

const rotate = (q: Quat, v: V): V => {
  const [x, y, z] = [
    2 * (q[1] * v[2] - q[2] * v[1]),
    2 * (q[2] * v[0] - q[0] * v[2]),
    2 * (q[0] * v[1] - q[1] * v[0]),
  ];
  return [
    v[0] + q[3] * x + q[1] * z - q[2] * y,
    v[1] + q[3] * y + q[2] * x - q[0] * z,
    v[2] + q[3] * z + q[0] * y - q[1] * x,
  ];
};

/** The small way from one orientation towards another, as a spin. */
const towards = (from: Quat, to: Quat): V => {
  const d = times(to, [-from[0], -from[1], -from[2], from[3]]);
  const k = d[3] < 0 ? -2 : 2;
  return [d[0] * k, d[1] * k, d[2] * k];
};

export type Body = { at: V; spin: Quat; size: number; round: number; front: boolean };

export function makeWorld(pieces: Piece[]) {
  const bodies = pieces.map((p) => ({
    at: p.wide.slice(0, 3) as V,
    go: [0, 0, 0] as V,
    spin: turned(p.turn),
    roll: [0, 0, 0] as V,
    size: p.wide[3],
    round: p.round * p.wide[3],
    front: p.wide[2] > 0,
  }));
  const state = {
    half: 8,
    /** The card keeps its size in pixels, so in a low window the ring around it is wider. */
    spread: 1,
    pointer: null as { x: number; y: number } | null,
    time: 0,
    shiver: 0,
    locked: false,
    lockTime: 0,
    /** Where the cube stands and how big a cell is. */
    cube: { x: 0, y: 0.9, cell: 1.7 },
  };
  const homes = () => pieces.map((p) => (state.half > 4 ? p.wide : p.tall));

  const place = () => {
    homes().forEach((h, i) => {
      const b = bodies[i];
      b.at = [h[0] * reach(), h[1] * Math.min(1.05, state.spread), h[2]];
      b.size = h[3];
      b.round = pieces[i].round * b.size;
      b.front = h[2] > 0;
      b.go = [0, 0, 0];
      b.roll = [0, 0, 0];
      b.spin = turned(pieces[i].turn);
    });
  };
  /** Between a phone and a wide window the ring around the card gets a little narrower. */
  const reach = () =>
    state.half > 4
      ? Math.min(1, state.half / 5.4) * state.spread
      : Math.min(1.25, state.half / 2.3);

  const stance = (): Quat => {
    const sway = Math.sin(state.lockTime * 0.5) * 0.13;
    return times(turned([0.5, 0, 0]), turned([0, -0.72 + sway, 0]));
  };

  /** Exact places in the finished cube, `gap` cells apart. */
  const fitted = (i: number, gap: number) => {
    const q = stance();
    const { x, y } = state.cube;
    const cell = Math.min(state.cube.cell, state.half * 0.6);
    const p = pieces[i];
    const v = rotate(q, p.cell.map((n) => n * cell * (1 + gap)) as V);
    return {
      at: [v[0] + x, v[1] + y, v[2] - 1.2] as V,
      spin: times(q, turned(p.fit)),
      size: cell * (p.packed ?? 1),
    };
  };

  const step = (dt: number) => {
    state.time += dt;
    const t = state.time;
    state.shiver = Math.max(0, state.shiver - dt * 1.5);
    if (state.locked) {
      state.lockTime += dt;
      // Gather with air between the pieces, hold for a breath, then close.
      const u = Math.min(1, Math.max(0, (state.lockTime - 0.95) / 0.34));
      const gap = 0.75 * (1 - u * u * u);
      const pull = Math.min(1, state.lockTime / 0.9);
      bodies.forEach((b, i) => {
        const to = fitted(i, gap);
        const k = u >= 1 ? 1 : 1 - Math.exp(-dt * (3 + pull * pull * 34));
        const turn = towards(b.spin, to.spin);
        for (const a of [0, 1, 2] as const) {
          b.at[a] += (to.at[a] - b.at[a]) * k;
          b.go[a] = 0;
          b.roll[a] = 0;
        }
        rollBy(b, turn, k);
        b.size += (to.size - b.size) * k;
        b.round = pieces[i].round * b.size;
      });
      return;
    }
    const now = homes();
    bodies.forEach((b, i) => {
      const h = now[i];
      const goal: V = [
        h[0] * reach() + Math.sin(t * 0.31 + i * 2.1) * 0.16,
        h[1] * Math.min(1.05, state.spread) + Math.sin(t * 0.43 + i * 1.3) * 0.2,
        h[2] + Math.sin(t * 0.27 + i * 0.7) * 0.18,
      ];
      const want: Quat = turned([
        pieces[i].turn[0] + Math.sin(t * 0.23 + i) * 0.28,
        pieces[i].turn[1] + Math.sin(t * 0.19 + i * 1.9) * 0.4,
        pieces[i].turn[2] + Math.sin(t * 0.21 + i * 2.7) * 0.22,
      ]);
      const lean = towards(b.spin, want);
      for (const a of [0, 1, 2] as const) {
        b.go[a] += (goal[a] - b.at[a]) * 3.2 * dt;
        b.roll[a] += lean[a] * 2.4 * dt;
      }
      b.size += (h[3] - b.size) * (1 - Math.exp(-dt * 4));
      b.round = pieces[i].round * b.size;

      // Out of the way of the pointer, and turned by its passing.
      if (state.pointer) {
        const dx = b.at[0] - state.pointer.x;
        const dy = b.at[1] - state.pointer.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const near = b.round + 1.15;
        if (d < near) {
          const f = ((near - d) / near) ** 1.4 * 26 * dt;
          b.go[0] += (dx / d) * f;
          b.go[1] += (dy / d) * f;
          b.go[2] -= f * 0.25;
          b.roll[0] -= (dy / d) * f * 0.55;
          b.roll[1] += (dx / d) * f * 0.55;
        }
      }
    });

    for (let i = 0; i < bodies.length; i++)
      for (let j = i + 1; j < bodies.length; j++) {
        const [a, b] = [bodies[i], bodies[j]];
        const n: V = [b.at[0] - a.at[0], b.at[1] - a.at[1], b.at[2] - a.at[2]];
        const d = Math.hypot(...n) || 0.01;
        const deep = a.round + b.round - d;
        if (deep <= 0) continue;
        const [ma, mb] = [a.size ** 3, b.size ** 3];
        const hit =
          (a.go[0] - b.go[0]) * n[0] + (a.go[1] - b.go[1]) * n[1] + (a.go[2] - b.go[2]) * n[2];
        // A cushion between them, and a bit of the speed they met with.
        const push = deep * 30 * dt + Math.max(0, hit / d) * 0.5;
        for (const k of [0, 1, 2] as const) {
          a.go[k] -= ((n[k] / d) * push * mb * 2) / (ma + mb);
          b.go[k] += ((n[k] / d) * push * ma * 2) / (ma + mb);
        }
        a.roll[2] += push * 0.3;
        b.roll[2] -= push * 0.3;
      }

    const rest = Math.exp(-dt * 1.7);
    bodies.forEach((b) => {
      for (const a of [0, 1, 2] as const) {
        b.go[a] *= rest;
        b.at[a] += b.go[a] * dt;
        b.roll[a] *= rest;
      }
      rollBy(b, b.roll, dt);
    });
  };

  const rollBy = (b: { spin: Quat }, r: V, k: number) => {
    const q = times([(r[0] * k) / 2, (r[1] * k) / 2, (r[2] * k) / 2, 1], b.spin);
    const l = Math.hypot(...q);
    b.spin = q.map((n) => n / l) as Quat;
  };

  /** What to draw: the bodies, shaking if somebody typed the wrong word. */
  const view = (): Body[] =>
    bodies.map((b, i) => {
      if (!state.shiver) return b;
      const k = state.shiver ** 1.5;
      const w = state.time * 74 + i * 1.7;
      return {
        ...b,
        at: [b.at[0] + Math.sin(w) * 0.085 * k, b.at[1] + Math.sin(w * 0.83) * 0.03 * k, b.at[2]],
        spin: times(
          turned([Math.sin(w * 0.9) * 0.03 * k, 0, Math.sin(w * 1.1) * 0.075 * k]),
          b.spin,
        ),
      };
    });

  return {
    state,
    step,
    view,
    place,
    lock() {
      state.locked = true;
      state.lockTime = 0;
      state.pointer = null;
    },
    /** Straight to the end, for people who asked for less motion. */
    settle() {
      state.lockTime = 2;
      bodies.forEach((b, i) => {
        Object.assign(b, fitted(i, 0));
        b.round = pieces[i].round * b.size;
      });
    },
    open() {
      state.locked = false;
      bodies.forEach((b, i) => {
        const out: V = [b.at[0] - state.cube.x, b.at[1] - state.cube.y, 0];
        b.go = [out[0] * 2.6, out[1] * 2.2, 0];
        b.roll = [Math.sin(i) * 3, Math.cos(i * 2) * 3, Math.sin(i * 3) * 2];
      });
    },
  };
}

export type World = ReturnType<typeof makeWorld>;
