import type { Good } from "./shop";
import { FREE, GREEN, type Rgb, ROWS, rowIsGreen, STAKES, TAN, TAU, WALL, weaver } from "./willow";

/* Shapes as bent grids. Ten numbers a point: place, normal, colour, and one spare for the weave. */

export const STRIDE = 10;
export type Mesh = { data: Float32Array; index: Uint32Array };
type Vec = [number, number, number];

const unit = (v: Vec): Vec => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => {
  const k = Math.min(1, Math.max(0, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function grid(
  nu: number,
  nv: number,
  at: (u: number, v: number) => Vec,
  tint: (u: number, v: number) => Rgb,
): Mesh {
  const data = new Float32Array((nu + 1) * (nv + 1) * STRIDE);
  const index = new Uint32Array(nu * nv * 6);
  const e = 1e-3;
  let k = 0;
  let q = 0;
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++) {
      const [u, v] = [i / nu, j / nv];
      const s = Math.min(1 - 2 * e, Math.max(2 * e, u));
      const [a, b, c, d] = [at(s + e, v), at(s - e, v), at(s, v + e), at(s, v - e)];
      const n = unit(
        cross([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [c[0] - d[0], c[1] - d[1], c[2] - d[2]]),
      );
      data.set([...at(u, v), ...n, ...tint(u, v), 0], k);
      k += STRIDE;
      if (i < nu && j < nv) {
        const o = i * (nv + 1) + j;
        index.set([o, o + 1, o + nv + 1, o + 1, o + nv + 2, o + nv + 1], q);
        q += 6;
      }
    }
  return { data, index };
}

function join(...parts: Mesh[]): Mesh {
  const data = new Float32Array(parts.reduce((n, p) => n + p.data.length, 0));
  const index = new Uint32Array(parts.reduce((n, p) => n + p.index.length, 0));
  let [d, k] = [0, 0];
  for (const p of parts) {
    data.set(p.data, d);
    p.index.forEach((v, i) => {
      index[k + i] = v + d / STRIDE;
    });
    d += p.data.length;
    k += p.index.length;
  }
  return { data, index };
}

/** A round thing: `r` and `y` by the angle from the bottom (0) to the top (1), `rib` round the side. */
const round = (
  r: (t: number) => number,
  y: (t: number) => number,
  tint: (t: number, a: number) => Rgb,
  rib: (t: number, a: number) => number = () => 1,
  lean = 0,
) =>
  grid(
    22,
    36,
    (u, v) => {
      const a = v * TAU;
      const far = r(u) * rib(u, a);
      const h = y(u);
      return [far * Math.cos(a) + lean * h * Math.abs(h), h, far * Math.sin(a)];
    },
    (u, v) => tint(u, v * TAU),
  );

const stalk = (points: Vec[], r0: number, r1: number, color: Rgb) =>
  grid(
    10,
    8,
    (u, v) => {
      const s = u * (points.length - 1);
      const i = Math.min(points.length - 2, Math.floor(s));
      const t = s - i;
      const [a, b] = [points[i], points[i + 1]];
      const r = r0 + (r1 - r0) * u;
      return [
        a[0] + (b[0] - a[0]) * t + Math.cos(v * TAU) * r,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t + Math.sin(v * TAU) * r,
      ];
    },
    () => color,
  );

/** The green star on a tomato or an aubergine. */
const star = (arms: number, long: number, y: number, drop: number, color: Rgb) =>
  grid(
    5,
    arms * 6,
    (u, v) => {
      const a = v * TAU;
      const far = u * long * (0.3 + 0.7 * Math.abs(Math.cos((a * arms) / 2)) ** 1.6);
      return [
        Math.cos(a) * far,
        y - drop * (far / long) ** 2 + 0.012 * Math.sin(u * 5),
        Math.sin(a) * far,
      ];
    },
    () => color,
  );

const wave = (a: number) =>
  Math.sin(a * 3 + 1.2) * 0.5 + Math.sin(a * 7) * 0.3 + Math.sin(a * 13 + 2) * 0.2;
const leaf: Rgb = [0.27, 0.5, 0.2];
const wood: Rgb = [0.42, 0.31, 0.16];

/** Every piece fills about a ball of radius one and is scaled by `size`. */
export const produce: Record<Good, { size: number; mesh: () => Mesh }> = {
  tomato: {
    size: 0.29,
    mesh: () =>
      join(
        round(
          (t) => Math.sin(t * Math.PI) ** 0.8 * 1.04,
          (t) => -Math.cos(t * Math.PI) * 0.82 - 0.2 * step(0.8, 1, t),
          (t) => mix([0.86, 0.13, 0.08], [0.93, 0.29, 0.1], step(0.72, 1, t)),
          (t, a) => 1 - 0.045 * Math.abs(Math.sin(a * 2.5)) ** 0.5 * step(0.35, 0.95, t),
        ),
        star(5, 0.56, 0.7, 0.03, leaf),
        stalk(
          [
            [0, 0.62, 0],
            [0.02, 0.82, 0.02],
            [0.1, 0.98, 0.02],
          ],
          0.06,
          0.05,
          leaf,
        ),
      ),
  },
  pear: {
    size: 0.31,
    mesh: () =>
      join(
        round(
          (t) => {
            const s = Math.sin(t * Math.PI);
            return (
              0.86 * s ** 0.75 * (1 - 0.5 * step(0.42, 0.86, t)) + 0.09 * step(0.86, 0.95, t) * s
            );
          },
          (t) => -Math.cos(t * Math.PI) * 1.08 + 0.2 + 0.16 * step(0.5, 1, t),
          (t, a) =>
            mix(
              [0.78, 0.76, 0.24],
              [0.87, 0.55, 0.22],
              0.62 *
                step(0.1, 0.9, Math.sin(a + 0.6)) *
                step(0.05, 0.5, t) *
                (1 - step(0.6, 0.95, t)) +
                wave(a + t * 9) * 0.04,
            ),
          () => 1,
          0.06,
        ),
        stalk(
          [
            [0.09, 1.34, 0],
            [0.12, 1.56, 0.02],
            [0.23, 1.78, 0.05],
          ],
          0.045,
          0.055,
          wood,
        ),
      ),
  },
  squash: {
    size: 0.42,
    mesh: () =>
      join(
        round(
          (t) => Math.sin(t * Math.PI) ** 0.62,
          (t) =>
            -Math.cos(t * Math.PI) * 0.7 - 0.2 * step(0.78, 1, t) + 0.14 * (1 - step(0, 0.2, t)),
          (_, a) => mix([0.94, 0.42, 0.08], [0.98, 0.58, 0.16], Math.abs(Math.sin(a * 5)) ** 0.6),
          (t, a) => 0.86 + 0.14 * Math.abs(Math.sin(a * 5)) ** 0.42 * Math.sin(t * Math.PI) ** 0.4,
        ),
        stalk(
          [
            [0, 0.42, 0],
            [0.03, 0.72, 0],
            [0.16, 0.95, 0.05],
          ],
          0.17,
          0.09,
          [0.55, 0.53, 0.27],
        ),
      ),
  },
  aubergine: {
    size: 0.33,
    mesh: () =>
      join(
        round(
          (t) => 0.74 * Math.sin(t * Math.PI) ** 0.62 * (1 - 0.46 * step(0.34, 1, t)),
          (t) => -Math.cos(t * Math.PI) * 1.18,
          () => [0.25, 0.08, 0.27],
          () => 1,
          0.13,
        ),
        round(
          (t) => 0.42 * (1 - t) ** 0.6 + 0.09,
          (t) => 0.93 + t * 0.36,
          () => leaf,
          (t, a) => 1 + 0.32 * (1 - t) * Math.cos(a * 5),
          0.13,
        ),
        stalk(
          [
            [0.2, 1.24, 0],
            [0.26, 1.42, 0],
            [0.38, 1.55, 0.04],
          ],
          0.1,
          0.09,
          leaf,
        ),
      ),
  },
  onion: {
    size: 0.27,
    mesh: () =>
      join(
        round(
          (t) =>
            Math.sin(t * Math.PI) ** 0.78 * (1 - 0.32 * step(0.7, 0.96, t)) +
            0.05 * step(0.8, 0.94, t) * (1 - step(0.985, 1, t)),
          (t) => -Math.cos(t * Math.PI) * 0.86 + 0.34 * step(0.84, 1, t),
          (t, a) =>
            mix(
              mix(
                [0.6, 0.12, 0.3],
                [0.78, 0.33, 0.47],
                0.5 + 0.5 * Math.sin(a * 19 + Math.sin(a * 5)),
              ),
              [0.86, 0.68, 0.48],
              step(0.86, 0.97, t),
            ),
          (_, a) => 1 + 0.008 * Math.sin(a * 19),
        ),
        stalk(
          [
            [0, -0.8, 0],
            [0, -0.92, 0],
          ],
          0.17,
          0.09,
          [0.87, 0.76, 0.55],
        ),
      ),
  },
  apple: {
    size: 0.29,
    mesh: () =>
      join(
        round(
          (t) => Math.sin(t * Math.PI) ** 0.72 * (0.9 + 0.12 * step(0.3, 0.75, t)),
          (t) =>
            -Math.cos(t * Math.PI) * 0.92 - 0.32 * step(0.84, 1, t) + 0.16 * (1 - step(0, 0.14, t)),
          (t, a) =>
            mix(
              [0.68, 0.74, 0.22],
              [0.83, 0.16, 0.16],
              step(-0.75, 0.45, Math.sin(a) + 0.35 * Math.sin(a * 11) * t) * step(0.06, 0.4, t),
            ),
          (t, a) => 1 + 0.03 * Math.cos(a * 5) * (1 - t),
        ),
        stalk(
          [
            [0, 0.5, 0],
            [0.02, 0.84, 0],
            [0.1, 1.12, 0.02],
          ],
          0.04,
          0.05,
          wood,
        ),
      ),
  },
};

/** The weaver for the whole wall. The spare number says how far along it a point lies, in radians. */
export const PER_ROUND = STAKES * 6;
const SIDES = 7;
export const PER_STEP = SIDES * 6;
export function wall(): Mesh {
  const n = ROWS * PER_ROUND;
  const data = new Float32Array((n + 1) * (SIDES + 1) * STRIDE);
  const index = new Uint32Array(n * PER_STEP);
  let [k, q] = [0, 0];
  for (let i = 0; i <= n; i++) {
    const a = (i / PER_ROUND) * TAU;
    const p = weaver(a);
    const [f, b] = [weaver(a + 0.004), weaver(a - 0.004)];
    const along = unit([f[0] - b[0], f[1] - b[1], f[2] - b[2]]);
    const out = unit(cross(along, [0, 1, 0]));
    const up = cross(out, along);
    /* A new rod starts every nine stakes or so, each with a tone of its own. */
    const rod = Math.floor((a / TAU) * 2.6);
    const tone = 0.93 + 0.11 * Math.sin(rod * 12.9898);
    const base = rowIsGreen(Math.floor(i / PER_ROUND)) ? GREEN : TAN;
    const color = base.map((c, x) => c * (tone + (x === 0 ? 0.02 : 0) * Math.sin(rod * 5))) as Rgb;
    for (let j = 0; j <= SIDES; j++) {
      const c = Math.cos((j / SIDES) * TAU);
      const s = Math.sin((j / SIDES) * TAU);
      const o = [0, 1, 2].map((x) => out[x] * c * 0.026 + up[x] * s * 0.0325);
      const m = unit([0, 1, 2].map((x) => out[x] * c + up[x] * s * 0.8) as Vec);
      data.set([p[0] + o[0], p[1] + o[1], p[2] + o[2], ...m, ...color, a], k);
      k += STRIDE;
      if (i < n && j < SIDES) {
        const z = i * (SIDES + 1) + j;
        index.set([z, z + 1, z + SIDES + 1, z + 1, z + SIDES + 2, z + SIDES + 1], q);
        q += 6;
      }
    }
  }
  return { data, index };
}

/** The stakes. Place holds the round of the rod and its height, the normal holds the number of the stake. */
export function stakes(): Mesh {
  const long = WALL + FREE;
  const rods = 40;
  const parts = Array.from({ length: STAKES }, (_, k) => {
    const m = grid(
      rods,
      6,
      () => [0, 0, 0],
      () => GREEN,
    );
    let o = 0;
    for (let i = 0; i <= rods; i++)
      for (let j = 0; j <= 6; j++) {
        /* Few points inside the wall, many where the stake will bend. */
        const u = i / rods;
        const y = u < 0.25 ? (u / 0.25) * WALL : WALL + ((u - 0.25) / 0.75) * FREE;
        const thin = 0.031 * (1 - 0.35 * (y / long) ** 3);
        const v = (j / 6) * TAU;
        const tone = 0.95 + 0.12 * Math.sin(k * 7.7);
        m.data.set(
          [
            Math.cos(v) * thin,
            y,
            Math.sin(v) * thin,
            k,
            Math.cos(v),
            Math.sin(v),
            ...GREEN.map((c) => c * tone),
            u,
          ],
          o,
        );
        o += STRIDE;
      }
    return m;
  });
  return join(...parts);
}

export const floor = () =>
  grid(
    24,
    46,
    (u, v) => {
      const r = 0.02 + u * 0.9;
      return [
        r * Math.cos(v * TAU),
        0.045 + 0.016 * Math.cos(u * 75) * Math.cos(v * TAU * 11.5),
        r * Math.sin(v * TAU),
      ];
    },
    (u) => mix(TAN, [0.72, 0.56, 0.34], 0.4 + 0.3 * Math.cos(u * 75)),
  );
