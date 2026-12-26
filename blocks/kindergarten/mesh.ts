import type { Point } from "./physics";

/* Turns outlines into wooden blocks with softly rounded edges. Every vertex is x y z nx ny nz. */

const EDGE = 0.05;
const STEPS = 4;

/** Rounds the sharp corners of a counter-clockwise outline and gives every point its normal. */
function soften(outline: Point[], r: number) {
  const out: { p: Point; n: Point }[] = [];
  const count = outline.length;
  for (let i = 0; i < count; i++) {
    const [a, b, c] = [outline[(i + count - 1) % count], outline[i], outline[(i + 1) % count]];
    const into = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const away = Math.atan2(c[1] - b[1], c[0] - b[0]);
    const turn = Math.atan2(Math.sin(away - into), Math.cos(away - into));
    if (Math.abs(turn) < 0.3) {
      const mid = into + turn / 2 - Math.PI / 2;
      out.push({ p: b, n: [Math.cos(mid), Math.sin(mid)] });
      continue;
    }
    const back = r * Math.tan(turn / 2);
    const from = into - Math.PI / 2;
    const cx = b[0] - Math.cos(into) * back - Math.cos(from) * r;
    const cy = b[1] - Math.sin(into) * back - Math.sin(from) * r;
    const parts = Math.max(3, Math.ceil(Math.abs(turn) * 4));
    for (let k = 0; k <= parts; k++) {
      const t = from + (turn * k) / parts;
      const n: Point = [Math.cos(t), Math.sin(t)];
      out.push({ p: [cx + n[0] * r, cy + n[1] * r], n });
    }
  }
  return out;
}

/** Cuts ears off a simple polygon until only triangles are left. */
function triangles(pts: Point[]) {
  const left = pts.map((_, i) => i);
  const out: number[] = [];
  const cross = (a: Point, b: Point, c: Point) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let guard = pts.length * 3;
  while (left.length > 3 && guard--) {
    for (let i = 0; i < left.length; i++) {
      const [ia, ib, ic] = [
        left[(i + left.length - 1) % left.length],
        left[i],
        left[(i + 1) % left.length],
      ];
      const [a, b, c] = [pts[ia], pts[ib], pts[ic]];
      if (cross(a, b, c) <= 1e-9) continue;
      const blocked = left.some((k) => {
        if (k === ia || k === ib || k === ic) return false;
        const p = pts[k];
        return cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
      });
      if (blocked) continue;
      out.push(ia, ib, ic);
      left.splice(i, 1);
      break;
    }
  }
  if (left.length === 3) out.push(...left);
  return out;
}

export function prism(outline: Point[], depth: number, round = 0.075) {
  const rim = soften(outline, round);
  const v: number[] = [];
  const ring = (k: number, side: number) => {
    const t = (k / STEPS) * (Math.PI / 2);
    const [c, s] = [Math.cos(t), Math.sin(t)];
    return rim.map(({ p, n }) => [
      p[0] - n[0] * EDGE * (1 - c),
      p[1] - n[1] * EDGE * (1 - c),
      side * (depth / 2 - EDGE * (1 - s)),
      n[0] * c,
      n[1] * c,
      side * s,
    ]);
  };
  const rings = [];
  for (let k = STEPS; k >= 0; k--) rings.push(ring(k, -1));
  for (let k = 0; k <= STEPS; k++) rings.push(ring(k, 1));
  for (let j = 0; j + 1 < rings.length; j++)
    for (let i = 0; i < rim.length; i++) {
      const k = (i + 1) % rim.length;
      const [a, b, c, d] = [rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i]];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  const cap = rings[rings.length - 1].map((p): Point => [p[0], p[1]]);
  const cut = triangles(cap);
  for (const side of [1, -1])
    for (let i = 0; i < cut.length; i += 3) {
      const three = [cut[i], cut[side > 0 ? i + 1 : i + 2], cut[side > 0 ? i + 2 : i + 1]];
      for (const k of three) v.push(cap[k][0], cap[k][1], (side * depth) / 2, 0, 0, side);
    }
  return new Float32Array(v);
}

/** Turned on the lathe: a profile of [radius, height, normal out, normal up] around the y axis. */
function lathe(profile: number[][], parts = 48) {
  const v: number[] = [];
  const at = (row: number[], k: number) => {
    const t = (k / parts) * Math.PI * 2;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    return [row[0] * s, row[1], row[0] * c, row[2] * s, row[3], row[2] * c];
  };
  for (let j = 0; j + 1 < profile.length; j++)
    for (let k = 0; k < parts; k++) {
      const [a, b] = [at(profile[j], k), at(profile[j], k + 1)];
      const [c, d] = [at(profile[j + 1], k + 1), at(profile[j + 1], k)];
      v.push(...a, ...b, ...c, ...a, ...c, ...d);
    }
  return new Float32Array(v);
}

export function column(r: number, height: number) {
  const rows = [[0, -height / 2, 0, -1]];
  for (const side of [-1, 1])
    for (let i = 0; i <= STEPS; i++) {
      const t = ((side < 0 ? STEPS - i : i) / STEPS) * (Math.PI / 2);
      const [c, s] = [Math.cos(t), Math.sin(t)];
      rows.push([r - EDGE * (1 - c), side * (height / 2 - EDGE * (1 - s)), c, side * s]);
    }
  rows.push([0, height / 2, 0, 1]);
  return lathe(rows);
}

export function sphere(r: number) {
  const rows = Array.from({ length: 33 }, (_, i) => {
    const t = (i / 32 - 0.5) * Math.PI;
    return [Math.cos(t) * r, Math.sin(t) * r, Math.cos(t), Math.sin(t)];
  });
  return lathe(rows);
}

/** A circle as an outline, for wheels and round rooms. */
export const circle = (r: number, n = 56) =>
  Array.from({ length: n }, (_, i): Point => {
    const t = (i / n) * Math.PI * 2;
    return [Math.cos(t) * r, Math.sin(t) * r];
  });
