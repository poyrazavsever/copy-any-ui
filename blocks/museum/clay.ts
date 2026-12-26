/*
 * The few tools every creature is made with: a round lattice, a wall of cells with holes, a tube
 * along a path and a turned ring. All of it is plain geometry, there are no model files.
 */

export type V3 = [number, number, number];
export type Mesh = { data: Float32Array; index: Uint32Array };

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const times = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const unit = (a: V3): V3 => times(a, 1 / (Math.hypot(...a) || 1));
export const between = (a: V3, b: V3, t: number): V3 => add(times(a, 1 - t), b, t);

/** Any direction at right angles to `d`, and the third one that completes the corner. */
export const corner = (d: V3): [V3, V3] => {
  const side = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  return [side, cross(side, d)];
};

type Cell = { centre: V3; corners: V3[] };
type Place = (p: V3, lift: number) => V3;

/** Position, normal, how much light reaches it (0 to 1), and whether it is living matter. */
const STRIDE = 8;

export class Clay {
  private data: number[] = [];
  private index: number[] = [];

  /** `fine` is 1 for a close look and less for something seen from far away. */
  constructor(readonly fine: number) {}

  steps(n: number, least = 3) {
    return Math.max(least, Math.round(n * this.fine));
  }

  /**
   * A skin over rows of points. Each row is a closed loop. `first` and `last` give the normals of
   * the outer rows where the neighbours are missing; without them they are worked out.
   */
  skin(rows: V3[][], light: (row: number) => number, first?: V3[], last?: V3[], live = 0) {
    const base = this.data.length / STRIDE;
    const [m, n] = [rows.length, rows[0].length];
    const normals = rows.map((row, j) =>
      row.map((_, i) => {
        if (j === 0 && first) return first[i];
        if (j === m - 1 && last) return last[i];
        const around = add(row[(i + 1) % n], row[(i + n - 1) % n], -1);
        const along = add(rows[Math.min(m - 1, j + 1)][i], rows[Math.max(0, j - 1)][i], -1);
        return unit(cross(around, along));
      }),
    );
    // The cross product may point inwards: compare it once with a normal that is known.
    const check = first ? dot(normals[1][0], first[0]) + dot(normals[1][n >> 1], first[n >> 1]) : 1;
    const turn = check < 0 ? -1 : 1;
    for (let j = 0; j < m; j++)
      for (let i = 0; i < n; i++) {
        const given = (j === 0 && first) || (j === m - 1 && last);
        const k = given ? 1 : turn;
        const q = normals[j][i];
        this.data.push(...rows[j][i], q[0] * k, q[1] * k, q[2] * k, light(j / (m - 1)), live);
      }
    for (let j = 0; j < m - 1; j++)
      for (let i = 0; i < n; i++) {
        const [a, b] = [base + j * n + i, base + j * n + ((i + 1) % n)];
        this.index.push(a, b, a + n, b, b + n, a + n);
      }
  }

  /** The frame around one hole: half a rounded bar that meets the half of the next cell. */
  cell({ centre, corners }: Cell, place: Place, bar: number, thick: number, round = 0.7) {
    const per = this.steps(5, 2);
    const rows = this.steps(6, 3);
    const edge: V3[] = [];
    corners.forEach((c, k) => {
      const next = corners[(k + 1) % corners.length];
      for (let i = 0; i < per; i++) edge.push(between(c, next, i / per));
    });
    const mids = corners.map((c, k) => between(c, corners[(k + 1) % corners.length], 0.5));
    const inner = mids.reduce((sum, p) => sum + Math.hypot(...add(p, centre, -1)), 0) / mids.length;
    const hole = edge.map((p) => {
      const out = add(p, centre, -1);
      const circle = inner / Math.hypot(...out);
      return add(centre, out, (1 - bar) * (1 - round + round * circle));
    });
    const grid = Array.from({ length: rows + 1 }, (_, j) => {
      const t = (j / rows) * Math.PI;
      return edge.map((p, i) => place(between(p, hole[i], Math.sin(t)), Math.cos(t) * thick));
    });
    const normals = edge.map((p) => unit(add(place(p, 0.01), place(p, -0.01), -1)));
    this.skin(
      grid,
      (t) => 1 - t * 0.72,
      normals,
      normals.map((q) => times(q, -1)),
    );
  }

  /** A tube along a path. `form` shapes its cut: 1 everywhere is round. */
  tube(
    path: V3[],
    radius: (t: number) => number,
    {
      sides = 10,
      form = () => 1,
      twist = 0,
      light = () => 1,
      live = 0,
    }: {
      sides?: number;
      form?: (angle: number) => number;
      twist?: number;
      light?: (t: number) => number;
      live?: number;
    } = {},
  ) {
    let [side] = corner(unit(add(path[1], path[0], -1)));
    const rows = path.map((p, j) => {
      const ahead = unit(add(path[Math.min(path.length - 1, j + 1)], path[Math.max(0, j - 1)], -1));
      side = unit(add(side, ahead, -dot(side, ahead)));
      const other = cross(ahead, side);
      const t = j / (path.length - 1);
      return Array.from({ length: sides }, (_, i) => {
        const a = (i / sides) * Math.PI * 2;
        const r = radius(t) * form(a);
        const at = a + twist * t;
        return add(add(p, side, Math.cos(at) * r), other, Math.sin(at) * r);
      });
    });
    this.skin(rows, light, undefined, undefined, live);
  }

  /** A straight spine with sharp blades, wide at the root, a point at the end. */
  spine(from: V3, to: V3, width: number, blades = 3, twist = 0.5) {
    const rings = this.steps(26, 7);
    const path = Array.from({ length: rings + 1 }, (_, j) => between(from, to, j / rings));
    this.tube(path, (t) => width * ((1 - t) ** 0.72 + 0.5 * Math.exp(-t * 16)) + 0.0006, {
      sides: Math.max(blades * 2, blades * this.steps(12, 2)),
      form: (a) => 0.42 + 0.58 * (0.5 + 0.5 * Math.cos(a * blades)) ** 1.7,
      twist,
    });
  }

  /** A shape turned on a wheel around the upright axis. */
  turned(
    profile: [number, number][],
    sides: number,
    wave: (angle: number, t: number) => number = () => 0,
  ) {
    const n = this.steps(sides, 12);
    this.skin(
      profile.map(([r, y], j) =>
        Array.from({ length: n }, (_, i): V3 => {
          const a = (i / n) * Math.PI * 2;
          const lift = wave(a, j / (profile.length - 1));
          return [Math.cos(a) * (r + lift), y, Math.sin(a) * (r + lift)];
        }),
      ),
      () => 0.9,
    );
  }

  /** The living cell inside: a soft ball. */
  alive(radius: number, at: V3 = [0, 0, 0], tall = 1) {
    const [n, m] = [this.steps(48, 12), this.steps(28, 8)];
    this.skin(
      Array.from({ length: m + 1 }, (_, j) =>
        Array.from({ length: n }, (_, i): V3 => {
          const [b, a] = [0.001 + (j / m) * (Math.PI - 0.002), (i / n) * Math.PI * 2];
          return add(at, [
            Math.sin(b) * Math.cos(a) * radius,
            Math.cos(b) * radius * tall,
            Math.sin(b) * Math.sin(a) * radius,
          ]);
        }),
      ),
      () => 1,
      undefined,
      undefined,
      1,
    );
  }

  done(): Mesh {
    return { data: new Float32Array(this.data), index: new Uint32Array(this.index) };
  }
}

/** A ball divided like a football: `n` steps along each edge of a body with twenty faces. */
export function ball(n: number) {
  const g = (1 + Math.sqrt(5)) / 2;
  const twelve = (
    [
      [-1, g, 0],
      [1, g, 0],
      [-1, -g, 0],
      [1, -g, 0],
      [0, -1, g],
      [0, 1, g],
      [0, -1, -g],
      [0, 1, -g],
      [g, 0, -1],
      [g, 0, 1],
      [-g, 0, -1],
      [-g, 0, 1],
    ] as V3[]
  ).map(unit);
  const twenty =
    "0 11 5 0 5 1 0 1 7 0 7 10 0 10 11 1 5 9 5 11 4 11 10 2 10 7 6 7 1 8 3 9 4 3 4 2 3 2 6 3 6 8 3 8 9 4 9 5 2 4 11 6 2 10 8 6 7 9 8 1"
      .split(" ")
      .map(Number);
  const points: V3[] = [];
  const known = new Map<string, number>();
  const faces: [number, number, number][] = [];
  const point = (p: V3) => {
    const q = unit(p);
    const key = q.map((x) => Math.round(x * 1e4)).join();
    const old = known.get(key);
    if (old !== undefined) return old;
    known.set(key, points.length);
    return points.push(q) - 1;
  };
  for (let f = 0; f < 60; f += 3) {
    const [a, b, c] = [twelve[twenty[f]], twelve[twenty[f + 1]], twelve[twenty[f + 2]]];
    const at = (i: number, j: number) =>
      point(add(add(times(a, (n - i - j) / n), b, i / n), c, j / n));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n - i; j++) {
        faces.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
        if (i + j < n - 1) faces.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
  }
  return { points, faces };
}

/** The same ball seen as cells: one around every point, mostly six-sided, always twelve with five. */
export function cells(n: number): Cell[] {
  const { points, faces } = ball(n);
  const middles = faces.map((f) => unit(add(add(points[f[0]], points[f[1]]), points[f[2]])));
  const around: number[][] = points.map(() => []);
  faces.forEach((f, k) => {
    for (const p of f) around[p].push(k);
  });
  return points.map((p, k) => {
    const [side, other] = corner(p);
    const angle = (q: V3) => Math.atan2(dot(q, other), dot(q, side));
    const corners = around[k].map((f) => middles[f]).sort((a, b) => angle(a) - angle(b));
    const centre = times(
      corners.reduce<V3>((sum, c) => add(sum, c), [0, 0, 0]),
      1 / corners.length,
    );
    return { centre, corners };
  });
}

export const onBall =
  (radius: number, at: V3 = [0, 0, 0]): Place =>
  (p, lift) =>
    add(at, unit(p), radius + lift);
