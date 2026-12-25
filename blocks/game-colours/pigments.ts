/** Five paints and how they mix. Paint takes light away, so blue and yellow make green here. */

export type Mix = readonly [number, number, number, number, number];
type Rgb = [number, number, number];

const linear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const parse = (hex: string) =>
  [1, 3, 5].map((i) => linear(Number.parseInt(hex.slice(i, i + 2), 16) / 255)) as Rgb;

/** `power` is how much a drop of it counts in the mix: black and blue go a long way. */
export const paints = [
  { id: "blue", name: "Blue", hex: "#0b62b8", power: 0.7 },
  { id: "red", name: "Red", hex: "#e0204a", power: 0.75 },
  { id: "yellow", name: "Yellow", hex: "#ffc60a", power: 1.25 },
  { id: "white", name: "White", hex: "#fbfaf6", power: 3 },
  { id: "black", name: "Black", hex: "#211d2b", power: 0.32 },
] as const;

/** Kubelka and Munk: how much a paint swallows compared to how much it scatters. */
export const swallow = paints.map((p) =>
  parse(p.hex).map((r) => (1 - Math.max(r, 0.035)) ** 2 / (2 * Math.max(r, 0.035))),
);

export const count = (mix: Mix) => mix.reduce((a, b) => a + b, 0);

/** The share of every paint in the bowl, with its power counted in. */
export function shares(mix: Mix) {
  const parts = mix.map((n, i) => n * paints[i].power);
  const all = parts.reduce((a, b) => a + b, 0) || 1;
  return parts.map((p) => p / all);
}

export function blend(mix: Mix): Rgb {
  const part = shares(mix);
  return [0, 1, 2].map((c) => {
    const k = part.reduce((sum, p, i) => sum + p * swallow[i][c], 0);
    return gamma(1 + k - Math.sqrt(k * k + 2 * k));
  }) as Rgb;
}

export const css = (c: Rgb) => `rgb(${c.map((v) => Math.round(v * 255)).join(" ")})`;

/** Light, red (below zero: green) and yellow (below zero: blue), as whole numbers. */
export function read(c: Rgb) {
  const [r, g, b] = c.map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return {
    light: Math.round((0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s) * 100),
    red: Math.round((1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s) * 200),
    yellow: Math.round((0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s) * 200),
  };
}

/** 100 is the same colour; one point is about the smallest step an eye can see. */
export function likeness(a: Rgb, b: Rgb) {
  const p = read(a);
  const q = read(b);
  const far = Math.hypot((p.light - q.light) * 1.3, p.red - q.red, p.yellow - q.yellow);
  return Math.max(0, Math.round(100 - far * 2.2));
}

export type Level = {
  name: string;
  /** Blue, red, yellow, white, black. */
  recipe: Mix;
  seed: number;
  /** Mountains: x, z, foot radius, height. */
  hills: readonly (readonly [number, number, number, number])[];
  /** Longer than it is wide. */
  stretch: number;
  /** Place on the chart. */
  at: readonly [number, number];
};

export const levels: readonly Level[] = [
  {
    name: "Lantern Key",
    recipe: [0, 1, 3, 0, 0],
    seed: 3,
    hills: [[0, 0, 0.8, 0.74]],
    stretch: 1.08,
    at: [28, 62],
  },
  {
    name: "Fernholm",
    recipe: [1, 0, 2, 0, 0],
    seed: 12,
    hills: [
      [-0.12, 0, 0.74, 0.7],
      [0.42, 0.12, 0.42, 0.34],
    ],
    stretch: 1.24,
    at: [92, 32],
  },
  {
    name: "Heron Sound",
    recipe: [2, 0, 1, 2, 0],
    seed: 27,
    hills: [[0.06, 0, 0.7, 0.92]],
    stretch: 1.1,
    at: [156, 70],
  },
  {
    name: "Plumb Rock",
    recipe: [1, 2, 0, 1, 0],
    seed: 31,
    hills: [
      [0.2, 0, 0.72, 0.64],
      [-0.4, 0.1, 0.44, 0.46],
    ],
    stretch: 1.2,
    at: [222, 34],
  },
  {
    name: "Saltwick",
    recipe: [0, 3, 1, 2, 0],
    seed: 44,
    hills: [[0, 0, 0.9, 0.52]],
    stretch: 1.12,
    at: [286, 66],
  },
  {
    name: "Old Kettle",
    recipe: [0, 2, 3, 0, 1],
    seed: 58,
    hills: [[0, 0, 0.84, 0.86]],
    stretch: 1.02,
    at: [350, 28],
  },
  {
    name: "Quiet Inch",
    recipe: [4, 1, 0, 2, 0],
    seed: 63,
    hills: [
      [-0.24, 0, 0.62, 0.6],
      [0.36, -0.06, 0.56, 0.5],
    ],
    stretch: 1.28,
    at: [412, 68],
  },
  {
    name: "Moss End",
    recipe: [1, 1, 4, 1, 0],
    seed: 71,
    hills: [
      [0.05, 0.02, 0.78, 0.7],
      [-0.44, 0.2, 0.34, 0.26],
    ],
    stretch: 1.16,
    at: [476, 36],
  },
  {
    name: "Far Slate",
    recipe: [3, 1, 1, 2, 1],
    seed: 86,
    hills: [[0, 0, 0.76, 1]],
    stretch: 1.06,
    at: [540, 64],
  },
];
