import { COUNT, N } from "./cloth";
import { type Shape, shapes } from "./shapes";

/* Everything the graphics card draws: eleven numbers a point, that is place, normal, print and colour. */
export const STRIDE = 11;

const M = N * 2 - 1;
export const FINE = M * M;

/** The triangles of the finer net the cloth is drawn with. */
export function clothTriangles(): Uint16Array {
  const list: number[] = [];
  for (let y = 0; y + 1 < M; y++)
    for (let x = 0; x + 1 < M; x++) {
      const i = y * M + x;
      if ((x + y) % 2) list.push(i, i + 1, i + M, i + 1, i + M + 1, i + M);
      else list.push(i, i + 1, i + M + 1, i, i + M + 1, i + M);
    }
  return new Uint16Array(list);
}

const fine = new Float32Array(FINE * 3);

/** One moment of the folding, between two kept pictures, rounded to a net twice as fine. */
export function shapeCloth(frames: Float32Array[], at: number, out: Float32Array) {
  const place = Math.min(frames.length - 1.0001, Math.max(0, at * (frames.length - 1)));
  const [a, b] = [frames[Math.floor(place)], frames[Math.floor(place) + 1]];
  const k = place % 1;
  for (let i = 0; i < COUNT; i++) {
    const to = (Math.floor(i / N) * 2 * M + (i % N) * 2) * 3;
    for (let n = 0; n < 3; n++) fine[to + n] = a[i * 3 + n] + (b[i * 3 + n] - a[i * 3 + n]) * k;
  }
  const between = (i: number, step: number, before: boolean, after: boolean) => {
    for (let n = 0; n < 3; n++) {
      const [p, q] = [fine[i - step + n], fine[i + step + n]];
      const o = before ? fine[i - 3 * step + n] : 2 * p - q;
      const r = after ? fine[i + 3 * step + n] : 2 * q - p;
      fine[i + n] = (9 * (p + q) - o - r) / 16;
    }
  };
  for (let y = 0; y < M; y += 2)
    for (let x = 1; x < M; x += 2) between((y * M + x) * 3, 3, x > 2, x < M - 3);
  for (let y = 1; y < M; y += 2)
    for (let x = 0; x < M; x++) between((y * M + x) * 3, M * 3, y > 2, y < M - 3);

  for (let y = 0; y < M; y++)
    for (let x = 0; x < M; x++) {
      const i = y * M + x;
      const at3 = i * 3;
      const l = (x ? i - 1 : i) * 3;
      const r = (x < M - 1 ? i + 1 : i) * 3;
      const u = (y ? i - M : i) * 3;
      const d = (y < M - 1 ? i + M : i) * 3;
      const [ax, ay, az] = [
        fine[r] - fine[l],
        fine[r + 1] - fine[l + 1],
        fine[r + 2] - fine[l + 2],
      ];
      const [bx, by, bz] = [
        fine[d] - fine[u],
        fine[d + 1] - fine[u + 1],
        fine[d + 2] - fine[u + 2],
      ];
      const [nx, ny, nz] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
      const size = Math.hypot(nx, ny, nz) || 1;
      const o = i * STRIDE;
      let hollow = 0;
      for (let n = 0; n < 3; n++) {
        out[o + n] = fine[at3 + n];
        const normal = [nx, ny, nz][n] / size;
        out[o + 3 + n] = normal;
        hollow +=
          ((fine[l + n] + fine[r + n] + fine[u + n] + fine[d + n]) / 4 - fine[at3 + n]) * normal;
      }
      out[o + 6] = x / (M - 1);
      out[o + 7] = y / (M - 1);
      out[o + 8] = hollow * 22;
    }
}

type Mesh = { data: Float32Array; list: Uint16Array };
type Point = [number, number, number];

/** A tube along a line of points, with its own radius, its own flatness and a few creases. */
function tube(line: (t: number) => Point, radius: (t: number) => number, seed: number): Mesh {
  const [LONG, ROUND] = [56, 22];
  const data = new Float32Array((LONG + 1) * (ROUND + 1) * STRIDE);
  const points: Point[] = [];
  for (let i = 0; i <= LONG; i++) {
    const t = i / LONG;
    const [p, q] = [line(Math.max(0, t - 0.01)), line(Math.min(1, t + 0.01))];
    const way = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
    const w = Math.hypot(...way);
    const [fx, fy, fz] = way.map((n) => n / w);
    // Sideways is level, so that the band never twists.
    const flatLength = Math.hypot(fx, fz) || 1;
    const [sx, sz] = [-fz / flatLength, fx / flatLength];
    const [ux, uy, uz] = [-fy * sz, fz * sx * -1 + fx * sz, fy * sx];
    const [cx, cy, cz] = line(t);
    for (let j = 0; j <= ROUND; j++) {
      const a = (j / ROUND) * Math.PI * 2;
      const crease =
        1 +
        0.075 * Math.sin(a * 5 + t * 7 + seed) +
        0.05 * Math.sin(a * 9 - t * 11 + seed * 2) * Math.sin(t * Math.PI);
      const r = radius(t) * crease;
      const [c, d] = [Math.cos(a) * r, Math.sin(a) * r * 0.86];
      points.push([cx + sx * c + ux * d, cy + uy * d, cz + sz * c + uz * d]);
      const o = (i * (ROUND + 1) + j) * STRIDE;
      data[o + 6] = 0.58 + t * 0.3;
      data[o + 7] = 0.62 + 0.24 * Math.abs((j / ROUND) * 2 - 1) + seed * 0.1;
      data[o + 8] = (1 - crease) * 5;
    }
  }
  return finish(data, points, LONG, ROUND);
}

function finish(data: Float32Array, points: Point[], long: number, round: number): Mesh {
  const W = round + 1;
  const list: number[] = [];
  for (let i = 0; i < long; i++)
    for (let j = 0; j < round; j++) {
      const n = i * W + j;
      list.push(n, n + 1, n + W, n + 1, n + W + 1, n + W);
    }
  points.forEach((p, n) => {
    const [i, j] = [Math.floor(n / W), n % W];
    const get = (a: number, b: number) =>
      points[Math.min(long, Math.max(0, a)) * W + (((b % round) + round) % round)];
    const [a, b, c, d] = [get(i - 1, j), get(i + 1, j), get(i, j - 1), get(i, j + 1)];
    const [ax, ay, az] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [bx, by, bz] = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
    const normal = [by * az - bz * ay, bz * ax - bx * az, bx * ay - by * ax];
    const size = Math.hypot(...normal) || 1;
    data.set(p, n * STRIDE);
    data.set(
      normal.map((m) => m / size),
      n * STRIDE + 3,
    );
  });
  return { data, list: new Uint16Array(list) };
}

/**
 * The knot: two bights that hold each other. Each one comes from its own side high, dips under the
 * two legs of the other and goes back. Its middle is the origin.
 */
export function knot(): Mesh[] {
  return [-1, 1].map((side) =>
    tube(
      (t) => {
        const far = 0.5;
        const turn = Math.min(1, Math.max(0, (t - 0.34) / 0.32));
        const angle = turn * Math.PI;
        const leg = t < 0.34 ? 1 - t / 0.34 : t > 0.66 ? (t - 0.66) / 0.34 : 0;
        const x = side * (leg * far - 0.02) - side * Math.sin(angle) * 0.2;
        const z = Math.cos(angle) * 0.155 * (1 - leg * 0.35);
        const high = 0.1 * ((x * side) / 0.24);
        const bend = leg * leg * (t < 0.5 ? -0.34 : 0.16);
        return [x, Math.min(high, 0.12) + bend, z * side];
      },
      (t) => 0.15 * Math.min(1, 0.5 + 2.2 * Math.min(t, 1 - t)),
      side,
    ),
  );
}

/** The present itself, turned on a lathe or cut as a box. */
export function present(id: Shape["id"], colors: Record<string, number[]>): Mesh {
  if (id === "box") return box(colors);
  const round = 48;
  const rows: { r: number; y: number; c: number[] }[] = [];
  const add = (c: number[], ...line: [number, number][]) => {
    for (const [r, y] of line) rows.push({ r, y, c });
  };
  if (id === "bottle") {
    const { glass, cork } = colors;
    add(glass, [0, 0.01], [0.47, 0.01], [0.5, 0.04], [0.5, 0.5], [0.5, 1.0], [0.5, 1.3]);
    for (let i = 1; i <= 10; i++) {
      const t = i / 10;
      add(glass, [0.5 - 0.33 * (t * t * (3 - 2 * t)), 1.3 + 0.62 * t]);
    }
    add(glass, [0.17, 2.1], [0.17, 2.12], [0.2, 2.13], [0.2, 2.2], [0.17, 2.21]);
    add(cork, [0.14, 2.22], [0.14, 2.4], [0.13, 2.43], [0, 2.43]);
  } else {
    const { glaze, inside } = colors;
    add(glaze, [0, 0.01], [0.48, 0.01], [0.5, 0.04], [0.5, 0.14]);
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * (Math.PI / 2);
      add(glaze, [0.5 + 0.62 * Math.sin(a), 0.16 + 0.82 * (1 - Math.cos(a))]);
    }
    add(inside, [1.1, 1.0], [1.06, 0.98]);
    for (let i = 14; i >= 0; i--) {
      const a = (i / 14) * (Math.PI / 2);
      add(inside, [0.02 + 1.03 * Math.sin(a), 0.22 + 0.74 * (1 - Math.cos(a))]);
    }
    add(inside, [0, 0.22]);
  }
  const points: Point[] = [];
  const data = new Float32Array(rows.length * (round + 1) * STRIDE);
  rows.forEach(({ r, y, c }, i) => {
    for (let j = 0; j <= round; j++) {
      const a = (j / round) * Math.PI * 2;
      points.push([Math.cos(a) * Math.max(r, 0.001), y, Math.sin(a) * Math.max(r, 0.001)]);
      data.set(c, (i * (round + 1) + j) * STRIDE + 8);
    }
  });
  return finish(data, points, rows.length - 1, round);
}

function box({ card, lid, tape }: Record<string, number[]>): Mesh {
  const w = shapes.box.half - 0.09;
  const h = shapes.box.high - 0.09;
  const data: number[] = [];
  const list: number[] = [];
  const slab = (size: number, low: number, top: number, color: number[], wide = size) => {
    for (const [axis, sign] of [0, 1, 2].flatMap((n) => [
      [n, 1],
      [n, -1],
    ])) {
      const first = data.length / STRIDE;
      for (const [u, v] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        const q = [0, 0, 0];
        q[axis] = sign;
        q[(axis + 1) % 3] = u * sign;
        q[(axis + 2) % 3] = v;
        const n = [0, 0, 0];
        n[axis] = sign;
        data.push(q[0] * wide, q[1] > 0 ? top : low, q[2] * size, ...n, 0, 0, ...color);
      }
      list.push(first, first + 1, first + 2, first, first + 2, first + 3);
    }
  };
  slab(w - 0.03, 0.01, h - 0.3, card);
  slab(w, h - 0.34, h, lid);
  slab(w + 0.004, h - 0.342, h + 0.004, tape, 0.12);
  return { data: new Float32Array(data), list: new Uint16Array(list) };
}
