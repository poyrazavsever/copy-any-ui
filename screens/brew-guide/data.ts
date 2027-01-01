/** Everything here is sample data: put your own recipe in its place. */

/** Grams of water for one cup. */
const CUP = 240;
export const MOST = 4;
export const HEAT = 94;

/** From fine to coarse. */
const GRINDS = [
  { name: "Fine", like: "like caster sugar" },
  { name: "Medium fine", like: "like table salt" },
  { name: "Medium", like: "like dry sand" },
  { name: "Medium coarse", like: "like rough sand" },
];
/** More coffee in the cone holds the water back, so bigger brews are ground a step coarser. */
const GRIND_FOR = [1, 1, 2, 2];

/** What the last cup taught you: grind steps to the coarse side, and grams of water to one of coffee. */
export type Tweak = { grind: number; ratio: number };
export const START: Tweak = { grind: 0, ratio: 16 };

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

export type Recipe = ReturnType<typeof recipe>;
export function recipe(cups: number, tweak: Tweak) {
  const water = cups * CUP;
  const coffee = Math.round(water / tweak.ratio);
  const at = clamp((GRIND_FOR[cups - 1] ?? 1) + tweak.grind, 0, GRINDS.length - 1);
  return { cups, water, coffee, ratio: tweak.ratio, grind: GRINDS[at] ?? { name: "", like: "" } };
}

/** Share of the water that is in the cone after each pour. The first only wets the coffee. */
const SHARES = [0.125, 0.375, 0.6875, 1];
/** Seconds by number of cups: between pours, for one pour, and for the last of it to run through. */
const GAP = [30, 40, 50, 60];
const POUR = [15, 24, 30, 36];
const DRAIN = [50, 70, 90, 110];
const WET = 40;

export type Pour = { start: number; end: number; to: number };
export function plan(cups: number) {
  const i = cups - 1;
  const gap = GAP[i] ?? 40;
  const pours: Pour[] = SHARES.map((share, n) => {
    const start = n === 0 ? 0 : WET + (n - 1) * gap;
    return { start, end: start + (n === 0 ? 10 : (POUR[i] ?? 24)), to: share * cups * CUP };
  });
  const over = (pours[3]?.start ?? 0) + (DRAIN[i] ?? 70);
  return { pours, over };
}

/** How full cone and jug are at each start and end of a pour, and when it is over. */
export const CONE = [0, 0.36, 0.16, 0.66, 0.3, 0.8, 0.34, 0.86, 0];
export const JUG = [0, 0, 0.05, 0.16, 0.28, 0.4, 0.56, 0.68, 1];

/** Wet grounds keep about twice their weight in water. */
export const inJug = (one: Recipe) => one.water - 2 * one.coffee;

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Both slides run from -2 to 2; 0 is right. */
export type Taste = { bite: number; body: number };
export const TASTE: Taste = { bite: -1, body: -1 };
/** Where the clock stands when the pour page is opened on its own. */
export const HALFWAY = 54;

/**
 * One step on from the last brew. Sour means too little came out of the coffee: finer.
 * Bitter means too much: coarser. Thin and strong only change how much coffee goes in.
 */
export const learn = ({ bite, body }: Taste, last: Tweak): Tweak => ({
  grind: clamp(last.grind + Math.sign(bite), -2, 2),
  ratio: clamp(last.ratio + Math.sign(body), 14, 18),
});

const word = (value: number, low: string, high: string) => {
  if (value === 0) return "";
  return `${Math.abs(value) > 1 ? "very" : "a little"} ${value < 0 ? low : high}`;
};
export function say({ bite, body }: Taste) {
  const words = [word(bite, "sour", "bitter"), word(body, "thin", "strong")].filter(Boolean);
  if (words.length === 0) return "Just right";
  const line = words.join(",\n");
  return line.charAt(0).toUpperCase() + line.slice(1);
}
