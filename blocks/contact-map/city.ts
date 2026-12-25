/**
 * An invented town, built from a few straight cuts. The land is a big sheet; main roads cut it into
 * quarters, streets cut the quarters into blocks, and a gentle bend at the end takes the ruler out of
 * it.
 * One unit is about a metre. The door is close to 0, 0 and north is up.
 */
export type Point = [number, number];
/** A shape with straight sides that never bends inwards; `gap` is half the street along each side. */
export type Cell = { p: Point[]; gap: number[] };
export type House = { p: Point[]; high: number; far: number };

export const [ALLEY, STREET, ROAD, QUAY] = [1.5, 2.6, 5.2, 4.2];

const dice = (() => {
  let seed = 41;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();

/** The gentle bend. */
const bend = ([x, y]: Point): Point => [
  x + 26 * Math.sin(y / 210 + 0.4) + 15 * Math.sin((x + y) / 330) - 10,
  y + 20 * Math.sin(x / 260 + 1.1) + 9 * Math.sin(y / 170 - x / 240) - 18,
];

export const middle = (p: Point[]): Point => [
  p.reduce((n, q) => n + q[0], 0) / p.length,
  p.reduce((n, q) => n + q[1], 0) / p.length,
];
const areaOf = (p: Point[]) =>
  Math.abs(
    p.reduce((n, [x, y], i) => n + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0),
  ) / 2;

/** Cuts a cell along a line; the new sides get a street of their own. */
function cut(cell: Cell, [ox, oy]: Point, [dx, dy]: Point, gap: number): Cell[] {
  const side = cell.p.map(([x, y]) => (x - ox) * dy - (y - oy) * dx);
  if (Math.min(...side) > -0.01 || Math.max(...side) < 0.01) return [cell];
  return [1, -1].map((sign) => {
    const out: Cell = { p: [], gap: [] };
    cell.p.forEach((a, i) => {
      const j = (i + 1) % cell.p.length;
      const [b, sa, sb] = [cell.p[j], side[i] * sign, side[j] * sign];
      if (sa >= 0) {
        out.p.push(a);
        out.gap.push(cell.gap[i]);
      }
      if (sa * sb < 0) {
        const t = sa / (sa - sb);
        out.p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        out.gap.push(sa > 0 ? gap : cell.gap[i]);
      }
    });
    return out;
  });
}

/** Moves every side inwards by its half street. */
function inset(cell: Cell, more = 0): Point[] {
  const n = cell.p.length;
  const turn = Math.sign(
    cell.p.reduce((v, [x, y], i) => v + x * cell.p[(i + 1) % n][1] - cell.p[(i + 1) % n][0] * y, 0),
  );
  let left = cell.p;
  for (let i = 0; i < n; i++) {
    const [a, b] = [cell.p[i], cell.p[(i + 1) % n]];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long < 0.01) continue;
    const d: Point = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
    const g = cell.gap[i] + more;
    const o: Point = [a[0] - d[1] * g * turn, a[1] + d[0] * g * turn];
    const side = left.map(([x, y]) => ((y - o[1]) * d[0] - (x - o[0]) * d[1]) * turn);
    const kept: Point[] = [];
    for (let k = 0; k < left.length; k++) {
      const m = (k + 1) % left.length;
      if (side[k] >= 0) kept.push(left[k]);
      if (side[k] * side[m] < 0) {
        const t = side[k] / (side[k] - side[m]);
        kept.push([
          left[k][0] + (left[m][0] - left[k][0]) * t,
          left[k][1] + (left[m][1] - left[k][1]) * t,
        ]);
      }
    }
    if (kept.length < 3) return [];
    left = kept;
  }
  return left;
}

/** Splits a quarter into blocks along its own grid. */
function streets(
  cell: Cell,
  angle: number,
  size: number,
  deep: number,
  stop: (c: Cell) => boolean,
): Cell[] {
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const us = cell.p.map(([x, y]) => x * c + y * s);
  const vs = cell.p.map(([x, y]) => -x * s + y * c);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  // Blocks are about twice as long as they are deep, and grow towards the edge of the map.
  const [x, y] = middle(cell.p);
  const scale = size * (1 + Math.max(0, Math.hypot((x + 250) / 1.7, y) - 330) / 230);
  const [w, h] = [(u1 - u0) / (scale * 1.9), (v1 - v0) / scale];
  if (Math.max(w, h) < 1.35 || stop(cell)) return [cell];
  const k = 0.5 + (dice() - 0.5) * 0.24;
  const gap = deep < 2 ? STREET : ALLEY;
  const tilt = dice() < 0.12 ? (dice() - 0.5) * 0.5 : 0;
  const at = w > h ? u0 + (u1 - u0) * k : (u0 + u1) / 2;
  const to = w > h ? (v0 + v1) / 2 : v0 + (v1 - v0) * k;
  const o: Point = [at * c - to * s, at * s + to * c];
  const a = angle + tilt + (w > h ? Math.PI / 2 : 0);
  const parts = cut(cell, o, [Math.cos(a), Math.sin(a)], gap);
  if (parts.length < 2) return [cell];
  return parts.flatMap((p) => streets(p, angle, size, deep + 1, stop));
}

/* ---------- the big cuts ---------- */

const [W, N, E, S] = [-1900, -1900, 1500, 900];
const sheet: Cell = {
  p: [
    [W, N],
    [E, N],
    [E, S],
    [W, S],
  ],
  gap: [0, 0, 0, 0],
};
const bank: Point = [0.16, -1];
const [west, rest] = cut(sheet, [48, 0], bank, QUAY).sort(
  (a, b) => middle(a.p)[0] - middle(b.p)[0],
);
const [river, east] = cut(rest, [172, 0], [0.13, -1], QUAY).sort(
  (a, b) => middle(a.p)[0] - middle(b.p)[0],
);

const roads = (cell: Cell, lines: [Point, Point][]) =>
  lines.reduce((all, [o, d]) => all.flatMap((c) => cut(c, o, d, ROAD)), [cell]);
const quarters = [
  ...roads(west, [
    [
      [-250, 0],
      [0.1, 1],
    ],
    [
      [0, -112],
      [1, 0.13],
    ],
    [
      [0, 158],
      [1, -0.1],
    ],
    [
      [-640, 0],
      [-0.42, 1],
    ],
    [
      [0, -520],
      [1, -0.12],
    ],
  ]),
  ...roads(east, [
    [
      [172, -90],
      [1, 0.62],
    ],
    [
      [420, 0],
      [-0.75, 1],
    ],
    [
      [172, 141],
      [1, -0.55],
    ],
    [
      [172, -560],
      [1, 0.2],
    ],
  ]),
];

/** Greens: where the cutting stops early. */
const greens: { at: Point; size: number }[] = [
  { at: [-395, -30], size: 9500 },
  { at: [-80, 250], size: 12000 },
  { at: [330, 10], size: 15000 },
  { at: [-760, -240], size: 16000 },
  { at: [-90, -330], size: 13000 },
];
const holds = (p: Point[], [x, y]: Point) =>
  p.every(([ax, ay], i) => {
    const [bx, by] = p[(i + 1) % p.length];
    return ((x - ax) * (by - ay) - (y - ay) * (bx - ax)) * Math.sign(turnOf(p)) <= 0;
  });
const turnOf = (p: Point[]) =>
  p.reduce((n, [x, y], i) => n + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);
const green = (p: Point[]) => greens.some((g) => holds(p, g.at) && areaOf(p) < g.size);

export const cells = quarters.flatMap((q) => {
  // The grid follows the longest side.
  const sides = q.p.map((a, i): [number, number] => {
    const b = q.p[(i + 1) % q.p.length];
    return [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.atan2(b[1] - a[1], b[0] - a[0])];
  });
  const angle = sides.sort((a, b) => b[0] - a[0])[0][1] + (dice() - 0.5) * 0.08;
  return streets(q, angle, 25, 0, (c) => green(c.p));
});

/** Long sides get extra points, so they can bend. */
const supple = (p: Point[], closed = true) =>
  p.flatMap((a, i) => {
    if (!closed && i === p.length - 1) return [a];
    const b = p[(i + 1) % p.length];
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 46));
    return Array.from(
      { length: n },
      (_, k): Point => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n],
    );
  });
export const lay = (p: Point[], closed = true) => supple(p, closed).map(bend);

const near = (to: Point) => (a: Cell, b: Cell) =>
  Math.hypot(middle(a.p)[0] - to[0], middle(a.p)[1] - to[1]) -
  Math.hypot(middle(b.p)[0] - to[0], middle(b.p)[1] - to[1]);
const built = cells.filter((c) => !green(c.p));
export const home = [...built].sort(near([18, -20]))[0];
export const halt = [...built].sort(near([-560, 78]))[0];

export const blocks = built
  .filter((c) => c !== home)
  .map((c) => inset(c))
  .filter((p) => p.length > 2 && areaOf(p) > 30)
  .map((p) => lay(p));
export const parks = cells.filter((c) => green(c.p)).map((c) => lay(inset(c)));
export const water = lay(inset(river, -1));
/** Our house. */
export const door = lay(inset(home));

/* ---------- bridges ---------- */

const across = (y: number, dy: number, half: number) => {
  const [a, b]: Point[] = [
    [48 - y * 0.16 - 4, y],
    [172 - (y + dy) * 0.13 + 4, y + dy],
  ];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [(-(b[1] - a[1]) / long) * half, ((b[0] - a[0]) / long) * half];
  return {
    line: [a, b],
    shape: lay([
      [a[0] + nx, a[1] + ny],
      [b[0] + nx, b[1] + ny],
      [b[0] - nx, b[1] - ny],
      [a[0] - nx, a[1] - ny],
    ]),
  };
};
const spans = [across(-105.6, 11, ROAD), across(153, -5, ROAD), across(-515, -52, ROAD)];
export const bridges = spans.map((b) => b.shape);

/** Our house grows this high. */
export const HIGH = 44;

/* ---------- houses and trees, for the low view ---------- */

/** Made when they are first needed: the flat map does without them. */
export function raise(): { houses: House[]; trees: Point[] } {
  const houses = built
    .filter((c) => c !== home && Math.hypot(...middle(c.p)) < 560)
    .flatMap((c) => {
      const far = Math.hypot(...middle(c.p));
      const [a, b] = c.p;
      const close = far < 300;
      const lots = close
        ? streets(c, Math.atan2(b[1] - a[1], b[0] - a[0]), 13, 9, () => false)
        : [c];
      return lots.map((lot) => ({
        p: inset({ p: lot.p, gap: lot.gap.map((g) => (g === ALLEY && close ? 0.25 : g)) }, 0.9).map(
          bend,
        ),
        high: 8 + dice() ** 2 * 17,
        far,
      }));
    })
    .filter((h) => h.p.length > 2 && areaOf(h.p) > 14);
  const trees = parks.flatMap((p) => {
    const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const [cx, cy] = middle(p);
    return Array.from(
      { length: 40 },
      (): Point => [x0 + (x1 - x0) * dice(), y0 + (y1 - y0) * dice()],
    ).filter(([x, y]) => holds(p, [cx + (x - cx) * 1.12, cy + (y - cy) * 1.12]));
  });
  return { houses, trees };
}
