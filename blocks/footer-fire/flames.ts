/**
 * Flames cut out of paper: every tongue is a handful of curves in a unit square, set side by side
 * into one outline. Moving all points through one smooth field keeps the cut clean while it lives.
 */
export const GROUND = 420;
export const WIDTH = 1440;

type Cut = number[][];
/** Two hooks, one above the other. */
const hook: Cut = [
  [0.2, 0, 0.31, 0.09, 0.22, 0.22],
  [0.12, 0.34, -0.07, 0.4, -0.02, 0.66],
  [0.02, 0.52, 0.12, 0.46, 0.22, 0.48],
  [0.42, 0.52, 0.42, 0.82, 0.02, 1],
  [0.52, 1.02, 0.88, 0.8, 0.78, 0.46],
  [0.71, 0.24, 0.76, 0, 1, 0],
];
/** One long S. */
const wave: Cut = [
  [0.2, 0, 0.34, 0.12, 0.26, 0.3],
  [0.19, 0.46, -0.02, 0.52, 0.06, 0.74],
  [0.12, 0.9, 0.36, 0.99, 0.62, 1],
  [0.38, 0.9, 0.36, 0.75, 0.56, 0.65],
  [0.9, 0.49, 0.82, 0.32, 0.74, 0.2],
  [0.67, 0.09, 0.78, 0, 1, 0],
];
/** A small leaf. */
const leaf: Cut = [
  [0.26, 0, 0.32, 0.2, 0.24, 0.42],
  [0.16, 0.72, 0.44, 1, 0.98, 0.98],
  [0.62, 0.86, 0.6, 0.62, 0.72, 0.44],
  [0.84, 0.26, 0.7, 0, 1, 0],
];
/** The same cut seen from behind. */
const turn = (cut: Cut): Cut => {
  const stops = [[0, 0], ...cut.map((c) => [c[4], c[5]])];
  return cut
    .map((c, i) => [1 - c[2], c[3], 1 - c[0], c[1], 1 - stops[i][0], stops[i][1]])
    .reverse();
};

export type Tongue = { cut: Cut; x: number; w: number; h: number; lift: number };
const row = (from: number, list: [Cut, number, number, number][]): Tongue[] => {
  let x = from;
  return list.map(([cut, w, h, lift]) => {
    const t = { cut, x, w, h, lift };
    x += w;
    return t;
  });
};

export const left = row(-196, [
  [hook, 196, 236, 64],
  [turn(wave), 128, 262, 44],
  [leaf, 78, 104, 34],
  [hook, 186, 268, 30],
  [turn(leaf), 84, 104, 14],
]);
export const right = row(996, [
  [leaf, 84, 96, 8],
  [turn(hook), 176, 232, 22],
  [turn(leaf), 74, 98, 34],
  [wave, 138, 296, 40],
  [turn(hook), 196, 248, 52],
]);
export const tongues = [...left, ...right];

/** What the air does to one tongue: pushed sideways, and fed. */
export type Air = { push: number; heat: number };
const quiet: Air = { push: 0, heat: 0 };

function outline(list: Tongue[], time: number, air: Air[], from: number, to: number) {
  const n = (v: number) => v.toFixed(1);
  let d = "";
  list.forEach((t, i) => {
    const a = air[i] ?? quiet;
    const next = list[i + 1]?.lift ?? 0;
    const at = (u: number, v: number) => {
      const up = v * t.h * (1 + a.heat * 0.42) + t.lift + (next - t.lift) * u;
      const k = (Math.max(0, up) / 250) ** 1.35;
      const x = t.x + u * t.w;
      const sway =
        Math.sin(time * 1.9 + x * 0.011 - up * 0.013) * 15 +
        Math.sin(time * 3.7 - x * 0.017 - up * 0.021) * 6 * (1 + a.heat);
      const lick = Math.sin(time * 2.6 + t.x * 0.05 - up * 0.008) * 0.05;
      return `${n(x + k * (sway + Math.tanh(a.push) * 88))} ${n(GROUND - up * (1 + lick * Math.min(1, k)) + Math.abs(Math.tanh(a.push)) * k * 18)}`;
    };
    if (!i) d = `M${from} ${GROUND + 6}L${at(0, 0)}`;
    for (const c of t.cut) d += `C${at(c[0], c[1])} ${at(c[2], c[3])} ${at(c[4], c[5])}`;
  });
  return `${d}L${to} ${GROUND + 6}Z`;
}

/** Left and right half of the fire as path data. */
export const fire = (time: number, air: Air[] = []) => [
  outline(left, time, air.slice(0, left.length), -300, 540),
  outline(right, time, air.slice(left.length), 940, 1740),
];
