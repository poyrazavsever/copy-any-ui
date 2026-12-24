/** The mountain itself: a height for every spot in a circle of radius 1, and the lines round it. */

export type Spot = readonly [x: number, y: number];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (t: number) => t * t * (3 - 2 * t);
const hash = (x: number, y: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function noise(x: number, y: number) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = soft(x - i);
  const v = soft(y - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

const bump = (x: number, y: number, cx: number, cy: number, size: number) =>
  Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (size * size));

export const PEAK: Spot = [0.04, -0.06];

export function heightAt(x: number, y: number) {
  const rim = Math.hypot(x, y);
  if (rim >= 1) return 0;
  const dx = x - PEAK[0];
  const dy = y - PEAK[1];
  const r = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  // Ridges run down from the top and get broader on the way.
  const ridge =
    0.13 * Math.sin(a * 3 + 0.6 + r * 1.6) +
    0.075 * Math.sin(a * 5 - 1.1 - r * 3) +
    0.03 * Math.sin(a * 11 + r * 7);
  const q = r * (1 - ridge * Math.min(1, r * 3.2));
  const cone = 0.86 * Math.exp(-((q / 0.4) ** 1.55)) + 0.2 * Math.max(0, 1 - q);
  const shoulders =
    0.13 * bump(x, y, -0.42, 0.12, 0.17) +
    0.1 * bump(x, y, 0.46, 0.2, 0.16) +
    0.09 * bump(x, y, 0.12, 0.52, 0.2) +
    0.1 * bump(x, y, -0.2, -0.5, 0.2);
  const rough =
    (noise(x * 6 + 9, y * 6 + 4) - 0.5) * 0.1 +
    (noise(x * 14 + 2, y * 14 + 7) - 0.5) * 0.06 +
    (noise(x * 30, y * 30) - 0.5) * 0.018;
  const calm = Math.min(1, r / 0.06);
  const edge = Math.min(1, (1 - rim) / 0.16);
  return Math.max(0, (cone + shoulders + rough * calm) * soft(edge));
}

export const TOP = heightAt(PEAK[0], PEAK[1]);

export type Contour = { z: number; loops: Float32Array[] };

/** Marching squares: every line of equal height, joined into closed loops. */
export function contours(count: number, grid = 132): Contour[] {
  const step = 2.04 / grid;
  const at = (i: number) => -1.02 + i * step;
  const n = grid + 1;
  const h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = heightAt(at(i), at(j));

  return Array.from({ length: count }, (_, level) => {
    const z = 0.012 + ((TOP - 0.02) * level) / (count - 1);
    const next = new Map<number, number>();
    // An edge is named after the grid point it starts from: even runs right, odd runs down.
    const point = (e: number): Spot => {
      const k = e >> 1;
      const i = k % n;
      const j = (k - i) / n;
      const t = (z - h[k]) / (h[e & 1 ? k + n : k + 1] - h[k]);
      return e & 1 ? [at(i), at(j) + t * step] : [at(i) + t * step, at(j)];
    };
    for (let j = 0; j < grid; j++)
      for (let i = 0; i < grid; i++) {
        const k = j * n + i;
        const bits =
          (h[k] > z ? 1 : 0) |
          (h[k + 1] > z ? 2 : 0) |
          (h[k + n + 1] > z ? 4 : 0) |
          (h[k + n] > z ? 8 : 0);
        if (bits === 0 || bits === 15) continue;
        const up = k * 2;
        const left = up + 1;
        const right = left + 2;
        const down = (k + n) * 2;
        // High ground always on the same hand, so the pieces chain up.
        const link: Record<number, number[]> = {
          1: [left, up],
          2: [up, right],
          3: [left, right],
          4: [right, down],
          5: [left, up, right, down],
          6: [up, down],
          7: [left, down],
          8: [down, left],
          9: [down, up],
          10: [up, right, down, left],
          11: [down, right],
          12: [right, left],
          13: [right, up],
          14: [up, left],
        };
        const l = link[bits];
        for (let m = 0; m < l.length; m += 2) next.set(l[m], l[m + 1]);
      }
    const loops: Float32Array[] = [];
    while (next.size) {
      const first = next.keys().next().value as number;
      const line: number[] = [];
      let e: number | undefined = first;
      let turn = 0;
      while (e !== undefined && next.has(e)) {
        const to: number | undefined = next.get(e);
        next.delete(e);
        if (turn++ % 2 === 0) line.push(...point(e));
        e = to;
      }
      if (line.length > 10) loops.push(Float32Array.from(line));
    }
    return { z, loops };
  });
}
