/**
 * Soft-edged solids as triangles. Flat solids are given by their corners; every face is moved in by
 * the radius, then faces, rolled edges and round corners are put back around the smaller body.
 * Round ones are turned from a profile. Each vertex is a point and its normal, six numbers.
 */

type V = [number, number, number];

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (a: V): V => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
const mix = (a: V, b: V, t: number): V =>
  unit(add([a[0] * (1 - t), a[1] * (1 - t), a[2] * (1 - t)], b, t));

/** Corners, and faces as lists of corners. Exactly three faces meet in every corner. */
function flat(corners: V[], faces: number[][], r: number) {
  const out: number[] = [];
  const put = (at: V, n: V) => out.push(...add(at, n, r), ...n);
  const middle = corners.reduce((a, b) => add(a, b, 1 / corners.length), [0, 0, 0] as V);
  const planes = faces.map((f) => {
    let n = unit(
      cross(add(corners[f[1]], corners[f[0]], -1), add(corners[f[2]], corners[f[0]], -1)),
    );
    if (dot(n, add(corners[f[0]], middle, -1)) < 0) n = [-n[0], -n[1], -n[2]];
    return { n, d: dot(n, corners[f[0]]) - r };
  });
  const inner = corners.map((_, c) => {
    const [a, b, e] = planes.filter((_, i) => faces[i].includes(c));
    const det = dot(a.n, cross(b.n, e.n));
    let p: V = [0, 0, 0];
    p = add(p, cross(b.n, e.n), a.d / det);
    p = add(p, cross(e.n, a.n), b.d / det);
    return add(p, cross(a.n, b.n), e.d / det);
  });
  const STEPS = 7;
  faces.forEach((f, i) => {
    for (let k = 1; k < f.length - 1; k++)
      for (const c of [f[0], f[k], f[k + 1]]) put(inner[c], planes[i].n);
    f.forEach((a, k) => {
      const b = f[(k + 1) % f.length];
      const j = faces.findIndex((g, m) => m > i && g.includes(a) && g.includes(b));
      if (j < 0) return;
      for (let t = 0; t < STEPS; t++) {
        const n = mix(planes[i].n, planes[j].n, t / STEPS);
        const m = mix(planes[i].n, planes[j].n, (t + 1) / STEPS);
        for (const [c, q] of [
          [a, n],
          [b, n],
          [a, m],
          [a, m],
          [b, n],
          [b, m],
        ] as const)
          put(inner[c], q);
      }
    });
  });
  corners.forEach((_, c) => {
    const [a, b, e] = planes.filter((_, i) => faces[i].includes(c)).map((p) => p.n);
    const at = (i: number, j: number) =>
      unit(
        add(
          add([a[0] * (STEPS - i - j), a[1] * (STEPS - i - j), a[2] * (STEPS - i - j)], b, i),
          e,
          j,
        ),
      );
    for (let i = 0; i < STEPS; i++)
      for (let j = 0; j < STEPS - i; j++) {
        for (const n of [at(i, j), at(i + 1, j), at(i, j + 1)]) put(inner[c], n);
        if (i + j < STEPS - 1)
          for (const n of [at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]) put(inner[c], n);
      }
  });
  return new Float32Array(out);
}

export const box = (x: number, y: number, z: number, r: number) =>
  flat(
    [
      [-x, -y, -z],
      [x, -y, -z],
      [x, y, -z],
      [-x, y, -z],
      [-x, -y, z],
      [x, -y, z],
      [x, y, z],
      [-x, y, z],
    ].map((v) => v.map((n) => n / 2) as V),
    [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [3, 2, 6, 7],
      [0, 3, 7, 4],
      [1, 2, 6, 5],
    ],
    r,
  );

/** Half of a cube, cut from edge to edge. Its middle is the middle of the whole cube. */
export const wedge = (r: number) =>
  flat(
    [
      [-0.5, -0.5, -0.5],
      [0.5, -0.5, -0.5],
      [-0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5],
      [-0.5, 0.5, 0.5],
    ],
    [
      [0, 1, 2],
      [3, 4, 5],
      [0, 1, 4, 3],
      [0, 2, 5, 3],
      [1, 2, 5, 4],
    ],
    r,
  );

/** Turned on the y axis: inner points from top to bottom and the normals between them. */
function turned(points: [number, number][], normals: [number, number][], r: number) {
  const line: [number, number, number, number][] = [];
  const all: [number, number][] = [[0, 1], ...normals, [0, -1]];
  points.forEach(([x, y], i) => {
    const [a, b] = [all[i], all[i + 1]];
    const from = Math.atan2(a[1], a[0]);
    const to = Math.atan2(b[1], b[0]);
    const steps = Math.max(1, Math.ceil(Math.abs(to - from) * 9));
    for (let k = 0; k <= steps; k++) {
      const t = from + ((to - from) * k) / steps;
      line.push([x + Math.cos(t) * r, y + Math.sin(t) * r, Math.cos(t), Math.sin(t)]);
    }
  });
  const out: number[] = [];
  const ROUND = 56;
  for (let k = 0; k < ROUND; k++)
    for (let i = 0; i < line.length - 1; i++) {
      const [c, s, d, e] = [k, k + 1].flatMap((n) => [
        Math.cos((n / ROUND) * Math.PI * 2),
        Math.sin((n / ROUND) * Math.PI * 2),
      ]);
      for (const [q, u, v] of [
        [line[i], c, s],
        [line[i + 1], c, s],
        [line[i], d, e],
        [line[i], d, e],
        [line[i + 1], c, s],
        [line[i + 1], d, e],
      ] as const)
        out.push(q[0] * u, q[1], q[0] * v, q[2] * u, q[3], q[2] * v);
    }
  return new Float32Array(out);
}

export const ball = () => turned([[0, 0]], [], 0.5);

export const drum = (r: number) =>
  turned(
    [
      [0, 0.5 - r],
      [0.5 - r, 0.5 - r],
      [0.5 - r, r - 0.5],
      [0, r - 0.5],
    ],
    [
      [0, 1],
      [1, 0],
      [0, -1],
    ],
    r,
  );

export const cone = (r: number) => {
  const l = Math.hypot(1, 0.55);
  const n: [number, number] = [1 / l, 0.55 / l];
  const low = r - 0.5;
  const tip = 0.5 - r / n[1];
  return turned(
    [
      [0, tip],
      [((tip - low) * n[1]) / n[0], low],
      [0, low],
    ],
    [n, [0, -1]],
    r,
  );
};
