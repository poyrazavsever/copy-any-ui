/*
 * The night in numbers: what the sky, the land and the weather are like at every hour.
 * Hours run on past midnight, so 7:24 in the morning is 31.4.
 */
type RGB = [number, number, number];

const rgb = (hex: string): RGB => {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => (v / 255) ** 2.2) as RGB;
};

type Moment = {
  at: number;
  top: RGB;
  mid: RGB;
  low: RGB;
  land: RGB;
  stars: number;
  /** How high the mountains stand, how much of the land is forest, lake or sea. */
  peaks: number;
  forest: number;
  water: number;
  rain: number;
};
const moment = (
  at: number,
  [top, mid, low, land]: [string, string, string, string],
  [stars, peaks, forest, water, rain]: [number, number, number, number, number],
): Moment => ({
  at,
  top: rgb(top),
  mid: rgb(mid),
  low: rgb(low),
  land: rgb(land),
  stars,
  peaks,
  forest,
  water,
  rain,
});

const moments: Moment[] = [
  moment(21.17, ["#2b4fc4", "#8f86d8", "#ffab7d", "#1b3350"], [0, 0.35, 0.25, 0, 0]),
  moment(21.8, ["#1c3cae", "#5668cc", "#f59a86", "#132a4c"], [0.3, 0.4, 0.3, 0, 0]),
  moment(22.6, ["#112a94", "#2a4cc2", "#8c86d8", "#0d1f45"], [0.8, 0.5, 0.45, 0, 0]),
  moment(23.4, ["#0b1f80", "#1b3cb2", "#4a66d2", "#0a1a40"], [1, 0.75, 0.6, 0.25, 0]),
  moment(23.8, ["#0a1c78", "#1937aa", "#4462d0", "#0a193e"], [1, 1, 0.6, 1, 0]),
  moment(24.5, ["#081765", "#15309a", "#3350bd", "#08153a"], [0.7, 1, 0.9, 0.1, 0.35]),
  moment(26.2, ["#0a185c", "#182f8a", "#3049a4", "#081434"], [0.12, 0.9, 1, 0, 1]),
  moment(27.6, ["#0b1c70", "#1b389e", "#4059b8", "#0a183c"], [0.7, 0.7, 0.8, 0, 0.45]),
  moment(28.8, ["#1530a0", "#3f5cc8", "#8a90dc", "#10224c"], [0.75, 0.45, 0.5, 0, 0]),
  moment(29.8, ["#3a5fd0", "#a79bdc", "#ffb39c", "#2b3a66"], [0.12, 0.2, 0.3, 0.25, 0]),
  moment(30.5, ["#6f97ea", "#f3b3cf", "#ffb490", "#56557f"], [0, 0.05, 0.12, 1, 0]),
  moment(31.4, ["#8fbcf4", "#ffc9d6", "#ffd9b4", "#6d6a92"], [0, 0, 0.05, 1, 0]),
];
export const DUSK = moments[0].at;
export const DAWN = moments[moments.length - 1].at;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: RGB, b: RGB, t: number) => a.map((v, i) => mix(v, b[i], t)) as RGB;
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const step = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function nightAt(hour: number) {
  const h = clamp(hour, DUSK, DAWN);
  const i = Math.min(
    moments.length - 2,
    Math.max(0, moments.findIndex((m) => m.at > h) - 1 + (h === DAWN ? moments.length : 0)),
  );
  const [a, b] = [moments[i], moments[i + 1]];
  const t = clamp((h - a.at) / (b.at - a.at));
  const num = (k: "stars" | "peaks" | "forest" | "water" | "rain") => mix(a[k], b[k], t);
  return {
    top: blend(a.top, b.top, t),
    mid: blend(a.mid, b.mid, t),
    low: blend(a.low, b.low, t),
    land: blend(a.land, b.land, t),
    stars: num("stars"),
    peaks: num("peaks"),
    forest: num("forest"),
    water: num("water"),
    rain: num("rain"),
    /** The moon climbs over the first half of the night and is gone before the light. */
    moon: [
      mix(1.45, -0.1, clamp((h - 21.9) / 7.2)),
      0.5 + 0.36 * Math.sin(clamp((h - 21.9) / 7.2) * Math.PI),
    ],
    moonlight: step(21.9, 23, h) * (1 - step(28.4, 29.6, h)),
    /** The sun comes up at 6:32, over the sea. */
    sun: [1.38, 0.335 + (h - 30.53) * 0.2],
    sunlight: step(29.7, 30.9, h),
    day: step(29.3, 31.1, h),
    /** The compartment lamp: full in the evening, a night light while people sleep, off at sunrise. */
    lamp: 1 - 0.62 * step(23.2, 24.4, h) * (1 - step(28.6, 29.4, h)) - 0.92 * step(29.5, 30.7, h),
  };
}
export type Night = ReturnType<typeof nightAt>;
