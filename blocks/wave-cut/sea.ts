/* The sea as numbers. Every point of water moves on its own small circle, which is how a real swell works;
   the crest, the carved lines and the boat all ask the same function where they are. */

export type Point = [number, number];
export type Frame = { w: number; h: number; horizon: number };
export type Swell = { y: number; parts: { a: number; k: number; speed: number; shift: number }[] };
/** A gouge mark: where it lies in the water, how deep, how long and how fat. */
export type Cut = { x: number; d: number; long: number; fat: number };

/** Fixed random numbers, so the carving is the same on every visit. */
export function dice(seed: number) {
  let n = seed;
  return () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
}

export function frameOf(w: number, h: number): Frame {
  return { w, h, horizon: Math.round(h * (w < h * 1.25 ? 0.63 : 0.565)) };
}

export function swells({ w, h, horizon }: Frame, wind: number): { back: Swell; front: Swell } {
  const deep = h - horizon;
  const wave = 0.55 * w + 0.65 * h;
  const force = 0.5 + 0.75 * Math.min(1, Math.abs(wind));
  const make = (y: number, a: number, length: number, shift: number): Swell => {
    const k = (Math.PI * 2) / length;
    return {
      y,
      parts: [
        { a: a * force, k, speed: 1, shift },
        { a: a * 0.24 * force, k: k * 2.3, speed: 1.52, shift: shift * 1.7 + 1.1 },
        { a: a * 0.07 * force, k: k * 5.1, speed: 2.26, shift: shift * 0.6 + 2.4 },
      ],
    };
  };
  return {
    back: make(horizon + deep * 0.25, deep * 0.09, wave * 0.62, 3.6),
    front: make(horizon + deep * 0.52, deep * 0.2, wave * 1.12, 1.2),
  };
}

/** The place of the water that rests at x, d below the surface. */
export function at(s: Swell, x: number, d: number, phase: number): Point {
  let px = x;
  let py = s.y + d;
  for (const p of s.parts) {
    const fall = p.a * Math.exp(-p.k * d * 0.8);
    const turn = p.k * x - phase * p.speed - p.shift;
    px -= fall * Math.sin(turn);
    py -= fall * Math.cos(turn);
  }
  return [px, py];
}

/** 1 on the crest, -1 in the trough. */
export const crest = (s: Swell, x: number, phase: number) =>
  Math.cos(s.parts[0].k * x - phase - s.parts[0].shift);

export const slope = (s: Swell, x: number, phase: number) =>
  Math.sin(s.parts[0].k * x - phase - s.parts[0].shift);

export function ridge(s: Swell, w: number, phase: number, d = 0, step = 14): Point[] {
  const out: Point[] = [];
  const over = s.parts[0].a * 1.6 + 20;
  for (let x = -over; x <= w + over; x += step) out.push(at(s, x, d, phase));
  return out;
}

/** Marks lie in loose rows: tight under the crest, wide apart further down. */
export function carve(seed: number, w: number, depth: number, unit: number, rows: number): Cut[] {
  const r = dice(seed);
  const cuts: Cut[] = [];
  for (let i = 0; i < rows; i++) {
    const t = (i + 0.45) / rows;
    const d = depth * t ** 1.55;
    let x = -unit * (0.4 + r());
    while (x < w + unit * 0.6) {
      const long = unit * (0.24 + 0.85 * r() ** 1.6) * (0.75 + 0.6 * t);
      cuts.push({
        x: x + long / 2,
        d: d + (r() - 0.5) * depth * 0.018,
        long,
        fat: 0.55 + 0.45 * r(),
      });
      x += long + unit * (0.06 + 0.42 * r() * (0.4 + t));
    }
  }
  return cuts;
}

/** One mark as an outline: a long lens, thicker behind than in front, pointed at both ends. */
export function lens(s: Swell, c: Cut, fat: number, phase: number, steps = 12): Point[] {
  const top: Point[] = [];
  const low: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = at(s, c.x + (t - 0.5) * c.long, c.d, phase);
    const f = fat * Math.sin(Math.PI * t ** 0.8) ** 0.85;
    top.push([x, y - f * 0.42]);
    low.push([x, y + f * 0.58]);
  }
  return top.concat(low.reverse());
}
