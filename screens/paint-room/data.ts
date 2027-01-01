import type { Veil } from "./theme";

export type Paint = { id: string; name: string; hex: string; line: string };
/** Woodwork and ceiling that go with a wall. Both are ids of a paint or a white. */
export type Pair = { name: string; wood: string; ceiling: string };

/** The strip, in the order it lies under the thumb. */
export const PAINTS: Paint[] = [
  { id: "oat", name: "Oat milk", hex: "#E6DAC2", line: "Warm, and never yellow" },
  { id: "butter", name: "Butter", hex: "#EFCF7D", line: "Good in a north room" },
  { id: "apricot", name: "Apricot", hex: "#EBAE7E", line: "Glows late in the day" },
  { id: "clay", name: "Flowerpot", hex: "#CF7A54", line: "Brick that has seen sun" },
  { id: "rhubarb", name: "Rhubarb", hex: "#DD968E", line: "Pink with some earth in it" },
  { id: "damson", name: "Damson", hex: "#6A3A4B", line: "Close to black at night" },
  { id: "ink", name: "Inkwell", hex: "#2E3744", line: "Makes pictures stand out" },
  { id: "harbour", name: "Harbour", hex: "#3D6384", line: "A clear, steady blue" },
  { id: "rain", name: "Rain", hex: "#AFC5CF", line: "Cool, for a bright room" },
  { id: "sage", name: "Sage bed", hex: "#AAB99C", line: "Grey until the sun is up" },
  { id: "olive", name: "Olive press", hex: "#90914F", line: "Kind to dark wood" },
  { id: "bottle", name: "Bottle", hex: "#2F5244", line: "Deep green, calm at night" },
];

const WHITES: Paint[] = [
  { id: "chalk", name: "Chalk", hex: "#F6F3EA", line: "" },
  { id: "bone", name: "Bone", hex: "#E2D8C3", line: "" },
  { id: "cloud", name: "Cloud", hex: "#E6ECEC", line: "" },
];

const three = (quiet: string, close: [string, string], bold: [string, string]): Pair[] => [
  { name: "Quiet", wood: quiet, ceiling: quiet },
  { name: "Close", wood: close[0], ceiling: close[1] },
  { name: "Bold", wood: bold[0], ceiling: bold[1] },
];

/** Three good partners for every wall. */
export const PAIRS: Record<string, Pair[]> = {
  oat: three("chalk", ["bone", "chalk"], ["ink", "chalk"]),
  butter: three("chalk", ["apricot", "chalk"], ["harbour", "chalk"]),
  apricot: three("chalk", ["clay", "bone"], ["damson", "chalk"]),
  clay: three("bone", ["damson", "bone"], ["rain", "chalk"]),
  rhubarb: three("chalk", ["damson", "bone"], ["bottle", "chalk"]),
  damson: three("bone", ["rhubarb", "bone"], ["butter", "chalk"]),
  ink: three("cloud", ["harbour", "rain"], ["clay", "bone"]),
  harbour: three("cloud", ["ink", "rain"], ["butter", "chalk"]),
  rain: three("cloud", ["harbour", "cloud"], ["clay", "chalk"]),
  sage: three("chalk", ["bottle", "chalk"], ["rhubarb", "chalk"]),
  olive: three("bone", ["bottle", "bone"], ["apricot", "chalk"]),
  bottle: three("bone", ["sage", "bone"], ["rhubarb", "bone"]),
};

export const paint = (id: string) =>
  [...PAINTS, ...WHITES].find((one) => one.id === id) ?? (PAINTS[0] as Paint);

/** The three lights a wall is judged in, and what each lays over the room. */
export const LIGHTS: { name: string; veil: Veil }[] = [
  { name: "Morning", veil: { color: "#FFE3C4", strength: 0.15 } },
  { name: "Noon", veil: { color: "#FFFFFF", strength: 0 } },
  { name: "Lamp", veil: { color: "#23130B", strength: 0.53 } },
];

/** Lengths in centimetres, so nothing is lost in the sums. */
export type Measures = {
  long: number;
  short: number;
  height: number;
  doors: number;
  windows: number;
};
export const ROOM: Measures = { long: 420, short: 340, height: 250, doors: 1, windows: 1 };

/** Square metres one door and one window take off the wall, what a litre covers, and the coats. */
const DOOR = 1.9;
const WINDOW = 1.5;
const COVERS = 12;
const COATS = 2;
const SKIRTING = 0.1;

export type Need = { area: number; litres: number; tins: { size: number; count: number }[] };

/** The tins that hold enough with the least left over, and of those the fewest. */
function tinsFor(litres: number, sizes: [number, number]) {
  const [big, small] = sizes;
  let best = { big: 0, small: Math.ceil(litres / small) };
  const volume = (one: typeof best) => one.big * big + one.small * small;
  for (let bigs = 1; bigs <= Math.ceil(litres / big); bigs++) {
    const one = { big: bigs, small: Math.ceil(Math.max(0, litres - bigs * big) / small) };
    const less = volume(one) - volume(best);
    if (less < 0 || (less === 0 && one.big + one.small < best.big + best.small)) best = one;
  }
  return [
    { size: big, count: best.big },
    { size: small, count: best.small },
  ].filter((one) => one.count > 0);
}

const need = (area: number, sizes: [number, number]): Need => {
  const rounded = Math.round(area * 10) / 10;
  const litres = Math.ceil(Math.round(((rounded * COATS) / COVERS) * 1000) / 100) / 10;
  return { area: rounded, litres, tins: tinsFor(litres, sizes) };
};

/** What to buy for this room. Swap the sizes for the ones your shop sells. */
export function shopping({ long, short, height, doors, windows }: Measures) {
  const round = (2 * (long + short)) / 100;
  return {
    walls: need((round * height) / 100 - doors * DOOR - windows * WINDOW, [2.5, 1]),
    wood: need(round * SKIRTING + doors * DOOR, [2.5, 0.5]),
    ceiling: need((long * short) / 10000, [2.5, 1]),
  };
}

export const metres = (cm: number) => `${(cm / 100).toFixed(1)} m`;
export const tinWords = (one: Need) =>
  one.tins.map((tin) => `${tin.count} × ${tin.size} l`).join(" and ");
