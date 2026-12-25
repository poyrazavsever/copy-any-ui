import type { Level } from "./pigments";

/** Points along one side of the relief. */
export const SIDE = 200;
/** Half the width of the sheet the island stands on. */
export const HALF = 1.7;
/** Inside this share of the coast it is mountain, outside it is beach. */
export const FOOT = 0.76;

export type Land = {
  /** x, height, z */
  place: Float32Array;
  normal: Float32Array;
  /** How far from the middle to the coast (1), light, moment the paint arrives (0 to 1). */
  facts: Float32Array;
  index: Uint32Array;
  /** Where the paint goes in. */
  crater: [number, number, number];
};

const mixed = (a: number, b: number, t: number) => a + (b - a) * t;
const soft = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function noiseOf(seed: number) {
  const dot = (x: number, y: number) => {
    let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };
  return (x: number, y: number) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = soft(0, 1, x - ix);
    const fy = soft(0, 1, y - iy);
    return mixed(
      mixed(dot(ix, iy), dot(ix + 1, iy), fx),
      mixed(dot(ix, iy + 1), dot(ix + 1, iy + 1), fx),
      fy,
    );
  };
}

/** The shape of an island: for every point its height and its distance to the coast (1). */
export function relief(level: Level) {
  const noise = noiseOf(level.seed);
  const top = level.hills.reduce((a, b) => (b[3] > a[3] ? b : a));
  const at = (x: number, z: number) => {
    const turn = Math.atan2(z, x);
    const wave = noise(Math.cos(turn) * 1.7 + 9, Math.sin(turn) * 1.7 + 9) - 0.5;
    const ripple = noise(Math.cos(turn) * 5 + 40, Math.sin(turn) * 5 + 40) - 0.5;
    const out = Math.hypot(x / level.stretch, z) / (1 + wave * 0.42 + ripple * 0.1);
    let y = 0;
    for (const [hx, hz, foot, tall] of level.hills) {
      const far = Math.hypot(x - hx, z - hz);
      const angle = Math.atan2(z - hz, x - hx);
      // Ridges run down from the top and get wider on the way.
      const ridge = Math.abs(
        noise(Math.cos(angle) * 3.2 + hx * 7 + 70, Math.sin(angle) * 3.2 + far * 1.4 + 70) * 2 - 1,
      );
      const t = Math.max(0, 1 - far / foot);
      let hill = tall * t ** 1.55 * (1 - ridge * 0.36 * soft(0, 0.35, far));
      if (hx === top[0]) hill -= soft(0.15, 0.03, far) * tall * 0.3;
      y = Math.max(y, hill) + Math.min(y, hill) * 0.35;
    }
    y *= soft(FOOT + 0.04, FOOT - 0.2, out);
    y += (noise(x * 9 + 20, z * 9 + 20) - 0.5) * 0.035 * soft(FOOT, FOOT - 0.2, out);
    // A step up from the beach, so the paint has an edge to stop at.
    y += 0.035 * soft(FOOT + 0.012, FOOT - 0.05, out);
    return { out, y: out < 1 ? y + 0.03 * soft(1, 0.95, out) : -(out - 1) * 0.5 };
  };
  return { at, top, noise };
}

/** A few plaster pines for scale. They stand on the slopes and are painted with them. */
export function pines(level: Level, { at, noise }: ReturnType<typeof relief>) {
  const found: { x: number; y: number; z: number; tall: number }[] = [];
  for (let k = 0; k < 260 && found.length < 30; k++) {
    const a = noise(k * 3.1 + 5, 2.5) * Math.PI * 4;
    const d = Math.sqrt(noise(k * 5.7 + 8, 7.5)) * 1.05;
    const x = Math.cos(a) * d * level.stretch;
    const z = Math.sin(a) * d;
    const { out, y } = at(x, z);
    if (!(out < FOOT - 0.06) || y < 0.05 || y > 0.24) continue;
    found.push({ x, y, z, tall: 0.085 + noise(k, 30) * 0.05 });
  }
  return found;
}

/** Everything about one island: relief, light, trees and the way paint runs down it. */
export function build(level: Level): Land {
  const shape = relief(level);
  const { at, top } = shape;
  const n = SIDE;
  const step = (HALF * 2) / (n - 1);
  const size = n * n;
  const high = new Float32Array(size);
  const coast = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const p = at((i % n) * step - HALF, Math.floor(i / n) * step - HALF);
    high[i] = p.y;
    coast[i] = p.out;
  }
  const look = (x: number, z: number) => {
    const gx = Math.max(0, Math.min(n - 1.001, (x + HALF) / step));
    const gz = Math.max(0, Math.min(n - 1.001, (z + HALF) / step));
    const i = Math.floor(gz) * n + Math.floor(gx);
    const fx = gx % 1;
    return mixed(mixed(high[i], high[i + 1], fx), mixed(high[i + n], high[i + n + 1], fx), gz % 1);
  };

  const when = run(high, coast, n, top, step);

  const place: number[] = [];
  const normal: number[] = [];
  const facts: number[] = [];
  const index: number[] = [];
  const sun = [-0.62, 0.56, 0.24];
  for (let i = 0; i < size; i++) {
    const c = i % n;
    const r = Math.floor(i / n);
    const x = c * step - HALF;
    const z = r * step - HALF;
    const h = Math.max(0, high[i]);
    const pick = (cc: number, rr: number) =>
      Math.max(0, high[Math.max(0, Math.min(n - 1, rr)) * n + Math.max(0, Math.min(n - 1, cc))]);
    const nx = pick(c - 1, r) - pick(c + 1, r);
    const nz = pick(c, r - 1) - pick(c, r + 1);
    const len = Math.hypot(nx, 2 * step, nz);
    // Walk towards the sun: whatever stands in the way throws a shadow here.
    let light = 1;
    for (let k = 1; k <= 26; k++) {
      const far = k * 0.034;
      const over = look(x + sun[0] * far, z + sun[2] * far) - (h + 0.012 + sun[1] * far);
      light = Math.min(light, 1 - Math.max(0, over) / (0.012 + far * 0.1));
    }
    // Hollows are a little darker than ridges.
    const around = (pick(c - 4, r) + pick(c + 4, r) + pick(c, r - 4) + pick(c, r + 4)) / 4 - h;
    const hollow = Math.max(-0.12, Math.min(0.35, around * 5));
    place.push(x, h, z);
    normal.push(nx / len, (2 * step) / len, nz / len);
    facts.push(coast[i], Math.max(0, light), hollow, when[i]);
    if (c < n - 1 && r < n - 1) index.push(i, i + n, i + 1, i + 1, i + n, i + n + 1);
  }

  for (const { x, y, z, tall } of pines(level, shape)) {
    const i = Math.round((z + HALF) / step) * n + Math.round((x + HALF) / step);
    const wide = tall * 0.3;
    const base = place.length / 3;
    for (let q = 0; q <= 8; q++) {
      const w = (q / 8) * Math.PI * 2;
      const dx = Math.cos(w);
      const dz = Math.sin(w);
      place.push(x + dx * wide, y + 0.005, z + dz * wide, x, y + tall, z);
      normal.push(dx * 0.94, 0.34, dz * 0.94, dx * 0.94, 0.34, dz * 0.94);
      facts.push(0, 1, 0.12, when[i], 0, 1, -0.05, when[i] + 0.03);
      const p = base + q * 2;
      if (q < 8) index.push(p, p + 1, p + 2);
    }
  }
  return {
    place: new Float32Array(place),
    normal: new Float32Array(normal),
    facts: new Float32Array(facts),
    index: new Uint32Array(index),
    crater: [top[0], look(top[0], top[1]), top[1]],
  };
}

/** Shortest way downhill from the crater to every point (Dijkstra): valleys fill first. */
function run(
  high: Float32Array,
  coast: Float32Array,
  n: number,
  top: readonly number[],
  step: number,
) {
  const time = new Float32Array(n * n).fill(1e9);
  const heap: [number, number][] = [];
  const push = (t: number, i: number) => {
    let k = heap.push([t, i]) - 1;
    while (k > 0) {
      const up = (k - 1) >> 1;
      if (heap[up][0] <= heap[k][0]) break;
      [heap[up], heap[k]] = [heap[k], heap[up]];
      k = up;
    }
  };
  const pop = () => {
    const first = heap[0];
    const last = heap.pop() as [number, number];
    if (heap.length) {
      heap[0] = last;
      for (let k = 0; ; ) {
        let s = k;
        for (const c of [2 * k + 1, 2 * k + 2])
          if (c < heap.length && heap[c][0] < heap[s][0]) s = c;
        if (s === k) break;
        [heap[s], heap[k]] = [heap[k], heap[s]];
        k = s;
      }
    }
    return first;
  };
  const start = Math.round((top[1] + HALF) / step) * n + Math.round((top[0] + HALF) / step);
  time[start] = 0;
  push(0, start);
  let longest = 0.001;
  while (heap.length) {
    const [t, i] = pop();
    if (t > time[i]) continue;
    if (coast[i] < FOOT) longest = Math.max(longest, t);
    for (let dz = -1; dz <= 1; dz++)
      for (let dx = -1; dx <= 1; dx++) {
        const j = i + dz * n + dx;
        if (j === i || coast[j] === undefined || coast[j] > FOOT + 0.06) continue;
        const long = Math.hypot(dx, dz) * step;
        const slope = (high[j] - high[i]) / long;
        const w = 3;
        const dent = (high[j - w] + high[j + w] + high[j - w * n] + high[j + w * n]) / 4 - high[j];
        const drag = Math.max(0.12, Math.min(3, 0.75 + slope * 1.1 - dent * 34));
        const next = t + long * drag;
        if (next < time[j]) {
          time[j] = next;
          push(next, j);
        }
      }
  }
  // Thick paint has round fingers: smooth the moments a little.
  for (let pass = 0; pass < 3; pass++) {
    const was = time.slice();
    for (let i = n; i < time.length - n; i++) {
      const near = [was[i], was[i - 1], was[i + 1], was[i - n], was[i + n]].filter((t) => t < 1e8);
      if (was[i] < 1e8) time[i] = near.reduce((a, b) => a + b, 0) / near.length;
    }
  }
  // Points nobody reaches (the sea) take the last moment, so the edge does not flicker.
  return time.map((t) => Math.min(1.3, t / longest));
}
