/*
 * The turner's bench. A doll is a line that is turned around an axis: give it a few points
 * (radius, height) and it comes back as a mesh, cut in two at the waist and hollow inside.
 */
import type { HeroId } from "./heroes";

type P = [r: number, y: number];
export const WAIST = 0.98;

const foot: P[] = [
  [0, 0],
  [0.5, 0],
  [0.55, 0.05],
  [0.7, 0.3],
  [0.79, 0.62],
  [0.785, WAIST],
];
const chest: P[] = [
  [0.785, WAIST],
  [0.72, 1.18],
  [0.57, 1.36],
  [0.505, 1.45],
];

/* Heads: every trade has its own hat, and a hat is only one more curve on the lathe. */
const heads: Record<HeroId, P[]> = {
  bram: [
    [0.57, 1.6],
    [0.6, 1.8],
    [0.545, 2.02],
    [0.515, 2.07],
    [0.53, 2.1],
    [0.535, 2.2],
    [0.66, 2.34],
    [0.69, 2.48],
    [0.57, 2.63],
    [0.3, 2.7],
    [0, 2.71],
  ],
  pearl: [
    [0.6, 1.43],
    [0.655, 1.48],
    [0.6, 1.54],
    [0.545, 1.56],
    [0.605, 1.76],
    [0.585, 2.0],
    [0.44, 2.24],
    [0.2, 2.35],
    [0, 2.37],
  ],
  juno: [
    [0.58, 1.62],
    [0.615, 1.82],
    [0.58, 2.02],
    [0.69, 2.06],
    [0.7, 2.09],
    [0.565, 2.13],
    [0.575, 2.28],
    [0.5, 2.39],
    [0.25, 2.43],
    [0, 2.44],
  ],
  nell: [
    [0.56, 1.6],
    [0.59, 1.8],
    [0.545, 2.04],
    [0.4, 2.25],
    [0.18, 2.34],
    [0, 2.36],
  ],
  tuck: [
    [0.58, 1.62],
    [0.605, 1.8],
    [0.565, 1.98],
    [0.7, 2.01],
    [0.71, 2.04],
    [0.58, 2.09],
    [0.54, 2.28],
    [0.36, 2.44],
    [0, 2.5],
  ],
  pip: [
    [0.57, 1.6],
    [0.6, 1.8],
    [0.55, 2.02],
    [0.4, 2.2],
    [0.345, 2.225],
    [0.36, 2.25],
    [0.31, 2.52],
    [0.25, 2.58],
    [0, 2.6],
  ],
};

/** The stand: four rings that carry the four numbers, between a foot and a plate. */
export const RINGS = [0.44, 0.33, 0.22, 0.11];
const stand: P[] = [
  [0, 0],
  [1.06, 0],
  [1.08, 0.02],
  [1.07, 0.045],
];
for (const y of [0.055, 0.165, 0.275, 0.385])
  stand.push([0.93, y], [0.99, y + 0.018], [1.005, y + 0.05], [0.99, y + 0.088], [0.93, y + 0.106]);
stand.push([0.94, 0.5], [0.97, 0.515], [0.965, 0.55], [0.9, 0.56], [0.0, 0.56]);
export const STAND = 0.56;

/** A smooth line through all points; the tightness keeps hats from bulging where they fold. */
function smooth(p: P[], steps: number): P[] {
  const out: P[] = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)];
    const b = p[i];
    const c = p[i + 1];
    const d = p[Math.min(p.length - 1, i + 2)];
    const gap = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const ga = Math.hypot(b[0] - a[0], b[1] - a[1]) || gap;
    const gd = Math.hypot(d[0] - c[0], d[1] - c[1]) || gap;
    const m = (k: 0 | 1) => ((c[k] - a[k]) / (ga + gap)) * gap * 0.9;
    const n = (k: 0 | 1) => ((d[k] - b[k]) / (gd + gap)) * gap * 0.9;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (k: 0 | 1) =>
        (2 * t3 - 3 * t2 + 1) * b[k] +
        (t3 - 2 * t2 + t) * m(k) +
        (-2 * t3 + 3 * t2) * c[k] +
        (t3 - t2) * n(k);
      out.push([Math.max(0, f(0)), f(1)]);
    }
  }
  out.push(p[p.length - 1]);
  return out;
}

export type Outline = { points: P[]; at: number[]; length: number };

function measured(points: P[]): Outline {
  const at = [0];
  for (let i = 1; i < points.length; i++)
    at.push(
      at[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]),
    );
  return { points, at, length: at[at.length - 1] };
}

/** The outside of a closed doll, from the middle of its foot to the top of its hat. */
export const outline = (id: HeroId) =>
  measured(smooth([...foot, ...chest.slice(1), ...heads[id]], 9));

/** How much open sky each point of the outline sees, found by looking around in the cut. */
function openness(p: P[]) {
  return p.map(([r, y], i) => {
    const a = p[Math.max(0, i - 1)];
    const b = p[Math.min(p.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / l;
    const ny = -(b[0] - a[0]) / l;
    let free = 0;
    let all = 0;
    for (let k = -4; k <= 4; k++) {
      const t = (k / 4.6) * (Math.PI / 2);
      const dx = nx * Math.cos(t) - ny * Math.sin(t);
      const dy = nx * Math.sin(t) + ny * Math.cos(t);
      const w = Math.cos(t);
      let hit = 1;
      for (let j = 0; j < p.length && hit === 1; j++) {
        const ex = p[j][0] - r;
        const ey = p[j][1] - y;
        const along = ex * dx + ey * dy;
        if (along > 0.02 && along < 0.55 && Math.abs(ex * -dy + ey * dx) < 0.02) hit = along / 0.55;
      }
      free += w * hit;
      all += w;
    }
    return free / all;
  });
}

export type Mesh = { data: Float32Array; index: Uint16Array };
/** Position 3, normal 3, picture 2, open sky 1, bare wood 1. */
export const STRIDE = 10;

function turn(
  line: { p: P; v: number; open: number; wood: number }[],
  cuts: Set<number>,
  around = 84,
): Mesh {
  const data: number[] = [];
  const index: number[] = [];
  let row = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [a, b] = [line[i], line[i + 1]];
    if (cuts.has(i)) continue;
    const normal = (k: number) => {
      const p = line[Math.max(0, cuts.has(k - 1) ? k : k - 1)].p;
      const q = line[Math.min(line.length - 1, cuts.has(k) ? k : k + 1)].p;
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l];
    };
    for (const [o, k] of [
      [a, i],
      [b, i + 1],
    ] as const) {
      const [nr, ny] = normal(k);
      for (let j = 0; j <= around; j++) {
        /* The seam of the picture is at the back, its middle looks at you. */
        const t = (j / around - 0.5) * Math.PI * 2;
        const x = Math.sin(t);
        const z = Math.cos(t);
        data.push(
          x * o.p[0],
          o.p[1],
          z * o.p[0],
          x * nr,
          ny,
          z * nr,
          j / around,
          o.v,
          o.open,
          o.wood,
        );
      }
    }
    for (let j = 0; j < around; j++) {
      const n = row + j;
      const m = n + around + 1;
      index.push(n, n + 1, m, n + 1, m + 1, m);
    }
    row += (around + 1) * 2;
  }
  return { data: new Float32Array(data), index: new Uint16Array(index) };
}

/** Both halves of a doll, each with its bare wooden inside. */
export function halves(id: HeroId): [Mesh, Mesh] {
  const o = outline(id);
  const open = openness(o.points);
  const seam = o.points.findIndex((p) => p[1] >= WAIST - 0.0001);
  const wall = 0.07;
  const half = (from: number, to: number, lower: boolean) => {
    const out = o.points.slice(from, to + 1).map((p, i) => ({
      p,
      v: o.at[from + i] / o.length,
      open: open[from + i],
      wood: 0,
    }));
    const inside = o.points
      .slice(from, to + 1)
      .map(([r, y]): P => {
        /* Hats are solid: the hollow ends inside the head. */
        const wide = Math.max(0, r - wall);
        return lower
          ? [wide, Math.max(wall, y)]
          : [y > 1.95 ? Math.min(wide, 0.42) : wide, Math.min(2, y)];
      })
      .map((p) => ({
        p,
        v: 0,
        open: lower ? 0.35 + (0.5 * p[1]) / WAIST : 0.45,
        wood: 1,
      }));
    /* Outside, over the rim, back along the inside. */
    const line = lower ? [...out, ...inside.reverse()] : [...inside.reverse(), ...out];
    const cut = lower ? out.length - 1 : inside.length - 1;
    const rim = { ...line[cut], wood: 1, open: 0.9 };
    const lip = { ...line[cut + 1], wood: 1, open: 0.9 };
    line.splice(cut + 1, 0, rim, lip);
    return turn(line, new Set([cut, cut + 2]), 72);
  };
  return [half(0, seam, true), half(seam, o.points.length - 1, false)];
}

export function standMesh(): Mesh {
  const line = smooth(stand, 3);
  const open = openness(line);
  return turn(
    line.map((p, i) => ({ p, v: p[1], open: open[i], wood: 1 })),
    new Set(),
    110,
  );
}

/** A turned ball, stretched into ears, noses and lamps. */
export function ballMesh(): Mesh {
  const line: P[] = [];
  for (let i = 0; i <= 18; i++) {
    const t = (i / 18 - 0.5) * Math.PI;
    line.push([Math.max(0, Math.cos(t)), Math.sin(t)]);
  }
  return turn(
    line.map((p) => ({ p, v: 0, open: 1, wood: 0 })),
    new Set(),
    28,
  );
}

export type Peg = {
  at: [number, number, number];
  size: [number, number, number];
  /** Lean to the side, in radians. */
  lean?: number;
  colour: string;
};

/** Ears and noses: small turned pieces that are pegged into the head. */
export const pegs: Record<HeroId, Peg[]> = {
  bram: [
    { at: [-0.53, 2.02, 0.02], size: [0.13, 0.13, 0.08], colour: "#2a0a1a" },
    { at: [0.53, 2.02, 0.02], size: [0.13, 0.13, 0.08], colour: "#2a0a1a" },
    { at: [0, 1.69, 0.6], size: [0.1, 0.075, 0.075], colour: "#2a0a1a" },
  ],
  pearl: [
    { at: [-0.52, 2.08, 0.02], size: [0.1, 0.1, 0.07], colour: "#7c3f2a" },
    { at: [0.52, 2.08, 0.02], size: [0.1, 0.1, 0.07], colour: "#7c3f2a" },
    { at: [0, 1.79, 0.62], size: [0.085, 0.062, 0.065], colour: "#38091f" },
  ],
  juno: [
    { at: [-0.5, 2.24, 0.06], size: [0.075, 0.21, 0.07], lean: 0.5, colour: "#8f5a78" },
    { at: [0.5, 2.24, 0.06], size: [0.075, 0.21, 0.07], lean: -0.5, colour: "#8f5a78" },
    { at: [0, 1.73, 0.62], size: [0.062, 0.115, 0.09], colour: "#ff9a2e" },
  ],
  nell: [
    { at: [-0.23, 2.68, 0], size: [0.115, 0.46, 0.075], lean: 0.17, colour: "#e8c3ad" },
    { at: [0.25, 2.66, 0], size: [0.115, 0.46, 0.075], lean: -0.3, colour: "#e8c3ad" },
    { at: [-0.228, 2.68, 0.045], size: [0.062, 0.35, 0.045], lean: 0.17, colour: "#f787ad" },
    { at: [0.248, 2.66, 0.045], size: [0.062, 0.35, 0.045], lean: -0.3, colour: "#f787ad" },
    { at: [0, 1.76, 0.6], size: [0.062, 0.045, 0.05], colour: "#d94a7c" },
  ],
  tuck: [
    { at: [0, 2.2, 0.55], size: [0.135, 0.135, 0.1], colour: "#38091f" },
    { at: [0, 2.2, 0.6], size: [0.1, 0.1, 0.08], colour: "#ffd873" },
    { at: [0, 1.72, 0.66], size: [0.13, 0.105, 0.17], colour: "#f787ad" },
  ],
  pip: [
    { at: [-0.56, 2.16, -0.02], size: [0.27, 0.27, 0.07], colour: "#a996b8" },
    { at: [0.56, 2.16, -0.02], size: [0.27, 0.27, 0.07], colour: "#a996b8" },
    { at: [-0.56, 2.16, 0.03], size: [0.18, 0.18, 0.05], colour: "#f787ad" },
    { at: [0.56, 2.16, 0.03], size: [0.18, 0.18, 0.05], colour: "#f787ad" },
    { at: [0, 1.73, 0.61], size: [0.07, 0.06, 0.07], colour: "#d94a7c" },
  ],
};
