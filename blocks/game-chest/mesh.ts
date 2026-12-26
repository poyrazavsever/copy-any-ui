/* Shapes for the box and what is in it. Every point carries: place, normal, colour or a spot in
   the painted sheet, and how shiny it is. */

export type V3 = [number, number, number];
export type Box = { at: V3; size: V3; skin?: Skin };
/** Which part of the sheet covers which side. Sides not named are plain birch. */
export type Skin = { front?: boolean; top?: boolean; side?: boolean; felt?: boolean };

export const STRIDE = 12;

/* Parts of the painted sheet, 0 to 1. */
export const SHEET = 2048;
const PX = 380;
export const spots = {
  front: { x: 8, y: 8, w: 2.6 * PX, h: 1.5 * PX },
  top: { x: 8, y: 1.5 * PX + 24, w: 2.6 * PX, h: 1.7 * PX },
  side: { x: 2.6 * PX + 24, y: 8, w: 1.7 * PX, h: 1.5 * PX },
  plain: { x: 2.6 * PX + 24, y: 1.5 * PX + 24, w: 1.7 * PX, h: 1.7 * PX },
};

/** A box with softly rounded edges. */
export function roundBox({ at, size, skin = {} }: Box, r = 0.022): number[] {
  const h = size.map((v) => v / 2) as V3;
  const out: number[] = [];
  const line = (a: number) => [-a, -a + r * 0.3, -a + r, a - r, a - r * 0.3, a];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const u = (axis + 1) % 3;
      const v = (axis + 2) % 3;
      const us = line(h[u]);
      const vs = line(h[v]);
      const point = (i: number, j: number) => {
        const p: V3 = [0, 0, 0];
        p[axis] = h[axis] * sign;
        p[u] = us[i];
        p[v] = vs[j];
        const inner = p.map((q, k) => Math.max(-h[k] + r, Math.min(h[k] - r, q)));
        const d = p.map((q, k) => q - inner[k]);
        const l = Math.hypot(...d) || 1;
        const n = d.map((q) => q / l);
        const w = inner.map((q, k) => q + n[k] * r + at[k]);
        let spot = spots.plain;
        let s = (w[u] + 1.4) / 3.2;
        let t = (w[v] + 1.4) / 3.2;
        if (axis === 2 && sign > 0 && skin.front) {
          spot = spots.front;
          s = (w[0] + 1.3) / 2.6;
          t = 1 - w[1] / 1.5;
        } else if (axis === 1 && sign > 0 && skin.top) {
          spot = spots.top;
          s = (w[0] + 1.3) / 2.6;
          t = (w[2] + 0.85) / 1.7;
        } else if (axis === 0 && skin.side) {
          spot = spots.side;
          s = 0.5 - (w[2] * sign) / 1.7;
          t = 1 - w[1] / 1.5;
        }
        const uv = [(spot.x + s * spot.w) / SHEET, (spot.y + t * spot.h) / SHEET];
        const felt = skin.felt ? [0.72, 0.13, 0.08, 1] : [0, 0, 0, 0];
        return [...w, ...n, uv[0], uv[1], ...felt];
      };
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 5; j++) {
          const q = [point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1)];
          for (const k of sign > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) out.push(...q[k]);
        }
    }
  return out;
}

type Ring = { r: number; y: number; colour: V3; shine: number };

/** Turned on a lathe: a line of radius and height spun round. */
export function lathe(rings: Ring[], turns = 48, wave = 0): number[] {
  const out: number[] = [];
  const at = (i: number, a: number) => {
    const g = rings[i];
    const p = rings[Math.max(0, i - 1)];
    const n = rings[Math.min(rings.length - 1, i + 1)];
    const an = (a / turns) * Math.PI * 2;
    const dr = n.r - p.r;
    const dy = n.y - p.y;
    const l = Math.hypot(dr, dy) || 1;
    const r = g.r * (1 + wave * Math.cos(an * 8) * Math.min(1, g.r * 4));
    return [
      Math.cos(an) * r,
      g.y,
      Math.sin(an) * r,
      (Math.cos(an) * dy) / l,
      -dr / l,
      (Math.sin(an) * dy) / l,
      0,
      0,
      ...g.colour,
      1 + g.shine,
    ];
  };
  for (let i = 0; i < rings.length - 1; i++)
    for (let a = 0; a < turns; a++) {
      const q = [at(i, a), at(i + 1, a), at(i + 1, a + 1), at(i, a + 1)];
      for (const k of [0, 1, 2, 0, 2, 3]) out.push(...q[k]);
    }
  return out;
}

/** Radius and height along a smooth line through a few points, coloured by height. */
function turned(
  points: [number, number][],
  paint: (y: number, i: number) => [V3, number],
  steps = 9,
): Ring[] {
  const out: Ring[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p = [
      points[Math.max(0, i - 1)],
      points[i],
      points[i + 1],
      points[Math.min(points.length - 1, i + 2)],
    ];
    for (let k = 0; k <= (i === points.length - 2 ? steps : steps - 1); k++) {
      const t = k / steps;
      const f = (d: 0 | 1) =>
        0.5 *
        (2 * p[1][d] +
          (p[2][d] - p[0][d]) * t +
          (2 * p[0][d] - 5 * p[1][d] + 4 * p[2][d] - p[3][d]) * t * t +
          (3 * p[1][d] - p[0][d] - 3 * p[2][d] + p[3][d]) * t ** 3);
      const y = f(1);
      const [colour, shine] = paint(y, i);
      out.push({ r: Math.max(0, f(0)), y, colour, shine });
    }
  }
  return out;
}

/* Linear light, not screen values. */
const coral: V3 = [0.86, 0.13, 0.07];
const sea: V3 = [0.01, 0.42, 0.4];
const night: V3 = [0.012, 0.05, 0.038];
const birch: V3 = [0.86, 0.68, 0.42];
const nut: V3 = [0.42, 0.19, 0.06];
const cap: V3 = [0.13, 0.075, 0.03];
const brass: V3 = [0.95, 0.6, 0.16];

export const things = {
  acorn: [
    ...lathe(
      turned(
        [
          [0, -0.36],
          [0.03, -0.33],
          [0.17, -0.22],
          [0.235, -0.02],
          [0.225, 0.08],
        ],
        () => [nut, 0.5],
      ),
    ),
    ...lathe(
      turned(
        [
          [0.2, 0.0],
          [0.275, 0.03],
          [0.28, 0.1],
          [0.2, 0.21],
          [0.05, 0.26],
          [0.032, 0.36],
          [0.04, 0.38],
          [0, 0.385],
        ],
        () => [cap, 0.12],
      ),
      48,
      0.02,
    ),
  ],
  top: lathe(
    turned(
      [
        [0, -0.42],
        [0.025, -0.38],
        [0.05, -0.3],
        [0.2, -0.18],
        [0.4, 0.0],
        [0.41, 0.07],
        [0.3, 0.14],
        [0.1, 0.18],
        [0.05, 0.24],
        [0.045, 0.38],
        [0.06, 0.42],
        [0, 0.44],
      ],
      (y) => [
        y < -0.3
          ? night
          : y < -0.13
            ? birch
            : y < -0.03
              ? coral
              : y < 0.09
                ? sea
                : y < 0.135
                  ? birch
                  : coral,
        0.55,
      ],
      14,
    ),
  ),
  bell: [
    ...lathe(
      turned(
        [
          [0.3, -0.3],
          [0.36, -0.3],
          [0.345, -0.24],
          [0.27, -0.1],
          [0.235, 0.08],
          [0.17, 0.2],
          [0.05, 0.245],
          [0.045, 0.28],
          [0.09, 0.33],
          [0.07, 0.4],
          [0, 0.42],
        ],
        (y) => [y > 0.245 ? coral : brass, y > 0.245 ? 0.5 : 2],
        10,
      ),
    ),
    ...lathe(
      turned(
        [
          [0, -0.41],
          [0.07, -0.37],
          [0.07, -0.31],
          [0.02, -0.26],
        ],
        () => [night, 0.5],
      ),
    ),
  ],
};
