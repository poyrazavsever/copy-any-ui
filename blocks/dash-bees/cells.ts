import type { Week } from "./season";

/* The comb. A frame keeps its order all year: brood low in the middle, a ring of pollen round it,
   honey above and in the corners. The numbers of the week decide how far each part reaches. */

export const EMPTY = 0;
export const HONEY = 1;
export const BROOD = 2;
export const POLLEN = 3;

/** One drawn cell stands for four on each side of twenty frames, at 0.4 g of honey a cell. */
export const KILO_PER_CELL = (4 * 0.4 * 2 * 20) / 1000;

export type Grid = {
  cols: number;
  rows: number;
  /** Centre of every cell in cell radii. */
  x: Float32Array;
  y: Float32Array;
  /** Size of the whole comb in cell radii. */
  w: number;
  h: number;
  broodRank: Uint16Array;
  honeyOrder: number[];
  seed: Float32Array;
};

export type Fill = { kind: Uint8Array; level: Float32Array; cap: Float32Array; day: Uint8Array };

const ROOT = Math.sqrt(3);

const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};

export function makeGrid(cols: number, rows: number): Grid {
  const n = cols * rows;
  const x = new Float32Array(n);
  const y = new Float32Array(n);
  const seed = new Float32Array(n);
  const w = ROOT * (cols + 0.5);
  const h = 1.5 * (rows - 1) + 2;
  const brood: number[] = [];
  const honey: number[] = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    x[i] = ROOT * (c + 0.5 + (r % 2) / 2);
    y[i] = 1 + 1.5 * r;
    seed[i] = noise(i + 1);
    const u = x[i] / w - 0.5;
    const v = y[i] / h;
    brood[i] = (u / 0.36) ** 2 + ((v - 0.63) / 0.34) ** 2 + seed[i] * 0.22;
    honey[i] = v - Math.abs(u) * 0.62 + Math.sin(u * 9) * 0.02 + noise(i + 900) * 0.05;
  }
  const order = brood.map((_, i) => i).sort((a, b) => brood[a] - brood[b]);
  const broodRank = new Uint16Array(n);
  order.forEach((cell, rank) => {
    broodRank[cell] = rank;
  });
  const honeyOrder = honey.map((_, i) => i).sort((a, b) => honey[a] - honey[b]);
  return { cols, rows, x, y, w, h, broodRank, honeyOrder, seed };
}

export function fillGrid(g: Grid, week: number, data: Week): Fill {
  const n = g.cols * g.rows;
  const kind = new Uint8Array(n);
  const level = new Float32Array(n);
  const cap = new Float32Array(n);
  const day = new Uint8Array(n);
  let left = data.pollen;
  /* Brood first, with a hole here and there where a bee has just come out. */
  const byRank = new Array<number>(n);
  for (let i = 0; i < n; i++) byRank[g.broodRank[i]] = i;
  let bred = 0;
  for (let r = 0; r < n && (bred < data.brood || left > 0); r++) {
    const i = byRank[r];
    const s = noise(i + 300 + week * 0.37);
    if (bred < data.brood) {
      if (s < 0.05) continue;
      kind[i] = BROOD;
      level[i] = 1;
      bred++;
      const ring = Math.round(g.broodRank[i] / 26);
      day[i] = 1 + ((ring * 4 + week * 7 + Math.floor(g.seed[i] * 4)) % 21);
      cap[i] = day[i] > 9 ? 1 : 0;
    } else if (s < 0.7) {
      kind[i] = POLLEN;
      level[i] = 0.45 + 0.55 * g.seed[i];
      left--;
    }
  }
  const full = data.honey / KILO_PER_CELL;
  let k = 0;
  for (const i of g.honeyOrder) {
    if (kind[i] !== EMPTY) continue;
    const l = Math.min(1, Math.max(0, (full - k) / 56 + 0.5));
    k++;
    if (l <= 0.02) continue;
    kind[i] = HONEY;
    level[i] = l;
    cap[i] = l >= 1 && full - k > 70 + g.seed[i] * 60 && week > 3 ? 1 : 0;
  }
  return { kind, level, cap, day };
}

export const names = ["Empty", "Honey", "Brood", "Pollen"];

/** Whole per cents that add up to one hundred. */
export function shares(f: Fill) {
  const count = [0, 0, 0, 0];
  for (const k of f.kind) count[k]++;
  const raw = count.map((c) => (c / f.kind.length) * 100);
  const out = raw.map(Math.floor);
  const rest = raw.map((v, i) => [v - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let i = 0; out.reduce((a, b) => a + b, 0) < 100; i++) out[rest[i][1]]++;
  return out;
}

export function about(f: Fill, i: number, bloom: string): { name: string; text: string } {
  const l = f.level[i];
  if (f.kind[i] === HONEY) {
    const grams = Math.max(0.1, Math.round(l * 4) / 10).toFixed(1);
    if (f.cap[i]) return { name: "Capped honey", text: `${grams} g, closed with wax` };
    return {
      name: "Honey",
      text:
        l >= 1
          ? `${grams} g, full but still too wet to close`
          : `${grams} g so far, mostly ${bloom.toLowerCase()}`,
    };
  }
  if (f.kind[i] === BROOD) {
    const d = f.day[i];
    if (d <= 3) return { name: "Egg", text: `Day ${d} of 21, it hatches on day 4` };
    if (d <= 9) return { name: "Larva", text: `Day ${d} of 21, fed by nurse bees all day` };
    const to = 21 - d;
    return {
      name: "Sealed brood",
      text: to
        ? `Day ${d} of 21, she comes out in ${to} ${to === 1 ? "day" : "days"}`
        : "Day 21, she comes out today",
    };
  }
  if (f.kind[i] === POLLEN) return { name: "Pollen", text: "Packed tight, food for the larvae" };
  return { name: "Empty", text: "Polished and ready to use" };
}
