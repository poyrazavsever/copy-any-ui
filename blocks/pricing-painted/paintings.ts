import type { Mark, Pigment } from "./watercolour";

/*
 * What is painted. Places are measured from the right edge (x) and the bottom edge (y) of a sheet
 * that is 500 high, so a painting keeps hugging its corner whatever the width of the card.
 */

type P = [number, number];

let count = 0;
const seed = () => {
  count += 1;
  return (count * 0.6180339) % 1;
};

const pool = (
  a: P,
  radii: P,
  from: Pigment,
  to: Pigment,
  o: {
    turn?: number;
    soft?: number;
    strength?: number;
    start?: number;
    length?: number;
    reserve?: number;
  } = {},
): Mark => ({
  kind: "pool",
  a,
  b: radii,
  c: [o.turn ?? 0, 0],
  width: 0,
  open: 0,
  close: 0,
  soft: o.soft ?? 1.2,
  strength: o.strength ?? 1,
  from,
  to,
  start: o.start ?? 0,
  length: o.length ?? 1.5,
  seed: seed(),
  reserve: o.reserve ?? 0,
});

const stroke = (
  a: P,
  b: P,
  c: P,
  width: number,
  from: Pigment,
  to: Pigment,
  o: Partial<
    Pick<Mark, "open" | "close" | "soft" | "strength" | "start" | "length" | "reserve">
  > = {},
): Mark => ({
  kind: "stroke",
  a,
  b,
  c,
  width,
  open: o.open ?? 0.3,
  close: o.close ?? 0.8,
  soft: o.soft ?? 0.8,
  strength: o.strength ?? 1,
  from,
  to,
  start: o.start ?? 0.3,
  length: o.length ?? 1.1,
  seed: seed(),
  reserve: o.reserve ?? 0,
});

const stem = (a: P, b: P, c: P, width: number, start: number, from: Pigment = "leaf"): Mark =>
  stroke(a, b, c, width, from, "lime", { open: 0.04, close: 0.12, start, length: 1 });

/** Petals round a cup. `tilt` flattens the flower as if it looked away. */
function flower(at: P, size: number, petals: number, turn: number, tilt: number, start: number) {
  const marks: Mark[] = [];
  for (let i = 0; i < petals; i++) {
    const angle = turn + (i / petals) * Math.PI * 2;
    const reach = size * (0.92 + 0.14 * Math.sin(i * 2.4 + turn));
    const tip: P = [at[0] + Math.cos(angle) * reach, at[1] + Math.sin(angle) * reach * tilt];
    const bend = angle + 0.16;
    const mid: P = [
      at[0] + Math.cos(bend) * reach * 0.55,
      at[1] + Math.sin(bend) * reach * 0.55 * tilt,
    ];
    marks.push(
      stroke(at, mid, tip, size * 0.27, "lemon", "lemon", {
        open: 0.55,
        close: 0.42,
        strength: 0.86,
        reserve: 0.82,
        start: start + i * 0.07,
        length: 0.8,
      }),
    );
  }
  marks.push(
    pool(at, [size * 0.27, size * 0.24 * (0.5 + tilt / 2)], "ochre", "lemon", {
      strength: 1.1,
      reserve: 0.6,
      start: start + 0.5,
      length: 0.7,
    }),
    pool([at[0] + size * 0.04, at[1] - size * 0.05], [size * 0.11, size * 0.09], "moss", "ochre", {
      strength: 0.8,
      start: start + 0.9,
      length: 0.6,
    }),
  );
  return marks;
}

/** Grass by the bell: thin blades and three buttercups. */
const buttercups: Mark[] = [
  pool([10, 60], [150, 120], "lime", "mist", { soft: 60, strength: 0.6, start: 0, length: 1.6 }),
  pool([30, 270], [70, 110], "mist", "lemon", { soft: 55, strength: 0.42, start: 0.1 }),
  stroke([120, -20], [118, 90], [150, 176], 6, "leaf", "lime", { start: 0.35 }),
  stroke([92, -20], [84, 130], [112, 262], 7, "moss", "lime", { start: 0.2 }),
  stroke([62, -20], [70, 90], [30, 214], 8, "leaf", "lime", { start: 0.3 }),
  stroke([34, -20], [20, 150], [66, 300], 8, "leaf", "mist", { start: 0.4 }),
  stroke([10, -20], [24, 80], [-8, 190], 10, "moss", "leaf", { start: 0.25 }),
  stroke([146, -20], [160, 40], [196, 92], 5, "lime", "leaf", { start: 0.5, strength: 0.8 }),
  stem([76, -10], [58, 180], [82, 342], 1.7, 0.5),
  stem([48, -10], [40, 130], [26, 246], 1.6, 0.6),
  stem([104, -10], [112, 90], [132, 212], 1.5, 0.7),
  ...flower([84, 352], 34, 5, 0.5, 0.8, 1),
  ...flower([25, 256], 28, 5, 1.2, 0.72, 1.2),
  ...flower([134, 218], 22, 5, 0.2, 0.66, 1.35),
];

/** The full border: daffodils over wet greens. */
const daffodils: Mark[] = [
  pool([0, 90], [190, 150], "lime", "leaf", { soft: 62, strength: 0.72, start: 0, length: 1.7 }),
  pool([20, 330], [96, 130], "mist", "lime", { soft: 60, strength: 0.6, start: 0.05, length: 1.6 }),
  pool([90, 200], [70, 80], "lemon", "lime", { soft: 50, strength: 0.42, start: 0.2 }),
  pool([18, 30], [84, 62], "leaf", "moss", { soft: 14, strength: 0.6, start: 0.25, length: 1.4 }),
  stroke([168, -20], [176, 80], [206, 150], 7, "leaf", "lime", { start: 0.4, strength: 0.85 }),
  stroke([140, -20], [130, 130], [166, 246], 10, "leaf", "lime", { start: 0.3 }),
  stroke([112, -20], [122, 90], [92, 214], 11, "moss", "leaf", { start: 0.35 }),
  stroke([84, -20], [64, 180], [110, 330], 11, "leaf", "lime", { start: 0.2 }),
  stroke([50, -20], [66, 120], [36, 250], 13, "moss", "lime", { start: 0.45 }),
  stroke([24, -20], [4, 190], [46, 372], 12, "leaf", "mist", { start: 0.3 }),
  stroke([0, -20], [16, 120], [-14, 280], 14, "moss", "leaf", { start: 0.4 }),
  stem([98, -10], [70, 200], [72, 352], 2.6, 0.5),
  stem([40, -10], [20, 130], [28, 232], 2.4, 0.6),
  stem([128, -10], [138, 80], [130, 166], 2, 0.7),
  stem([14, -10], [4, 260], [22, 420], 2, 0.7),
  ...flower([74, 366], 56, 6, 0.3, 0.86, 0.85),
  ...flower([24, 238], 50, 6, 0.9, 0.8, 1.1),
  ...flower([132, 176], 36, 6, 0.1, 0.7, 1.3),
  pool([20, 436], [13, 21], "lemon", "lime", { turn: 0.3, start: 1.35, length: 0.8 }),
];

/** Mimosa hanging in from the top corner, for the plan that never closes. */
function mimosa(): Mark[] {
  const marks: Mark[] = [
    pool([0, 420], [170, 120], "mist", "lime", { soft: 62, strength: 0.62, length: 1.7 }),
    pool([10, 200], [90, 170], "lime", "lemon", { soft: 60, strength: 0.5, start: 0.15 }),
    pool([0, 20], [130, 80], "mist", "leaf", { soft: 60, strength: 0.42, start: 0.3 }),
  ];
  const twigs: [P, P, P, number][] = [
    [[-10, 470], [70, 440], [104, 296], 0.2],
    [[-10, 380], [46, 330], [52, 150], 0.4],
    [[-10, 250], [30, 190], [26, 44], 0.6],
  ];
  for (const [a, b, c, start] of twigs) {
    marks.push(
      stroke(a, b, c, 2.4, "moss", "leaf", { open: 0.04, close: 0.2, start, length: 1.2 }),
    );
    for (let i = 2; i < 13; i++) {
      const t = i / 13;
      const u = 1 - t;
      const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0];
      const y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1];
      const side = i % 2 ? 1 : -1;
      const late = start + t * 0.7;
      if (i % 3) {
        const long = 46 - t * 16;
        marks.push(
          stroke(
            [x, y],
            [x + side * long * 0.6, y - 2],
            [x + side * long, y - long * 0.55],
            4.6,
            i % 4 ? "leaf" : "moss",
            "lime",
            { open: 0.5, close: 0.6, start: late, length: 0.7, strength: 0.9 },
          ),
        );
      }
      const r = 6.5 + ((i * 5) % 7) * 0.9;
      marks.push(
        pool([x - side * (r + 5), y - 8], [r, r * 0.95], "lemon", i % 4 ? "lemon" : "ochre", {
          start: late + 0.45,
          length: 0.6,
          strength: 0.95,
          reserve: 0.8,
        }),
      );
      if (i % 2) {
        marks.push(
          pool([x - side * (r * 2 + 9), y + 3], [r * 0.7, r * 0.7], "lemon", "lemon", {
            start: late + 0.6,
            length: 0.5,
            strength: 0.85,
            reserve: 0.8,
          }),
        );
      }
    }
  }
  return marks;
}

export const paintings: Mark[][] = [buttercups, daffodils, mimosa()];

/** A strip of meadow as wide as the page; `width` is in the same units as the height of 500. */
export function meadow(width: number): Mark[] {
  const marks: Mark[] = [];
  const wave = (n: number) => Math.sin(n * 12.9898) * 0.5 + 0.5;
  const step = Math.max(52, width / 64);
  for (let x = -60; x < width + 160; x += 300) {
    const n = x / 300;
    marks.push(
      pool([x, 40 + wave(n) * 30], [230, 120 + wave(n + 4) * 70], "lime", n % 2 ? "leaf" : "mist", {
        soft: 70,
        strength: 0.55,
        start: wave(n) * 0.4,
        length: 1.8,
      }),
    );
  }
  let i = 0;
  for (let x = 0; x < width + step; x += step) {
    i += 1;
    const r = wave(i);
    const lean = (wave(i + 40) - 0.5) * 110;
    const top = 130 + r * 190;
    const start = 0.2 + wave(i + 9) * 0.7;
    marks.push(
      stroke(
        [x, -30],
        [x - lean * 0.3, top * 0.55],
        [x + lean, top],
        8 + r * 9,
        i % 3 ? "leaf" : "moss",
        i % 4 ? "lime" : "mist",
        { start },
      ),
    );
    if (i % 5 === 2) {
      const tall = 260 + r * 120;
      marks.push(stem([x + 20, -10], [x + 8, tall * 0.5], [x + 26, tall], 2.6, start + 0.2));
      marks.push(...flower([x + 26, tall + 6], 34 + r * 20, 6, r * 2, 0.8, start + 0.7));
    }
  }
  return marks;
}
