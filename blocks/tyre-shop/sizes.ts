export type Size = { width: number; profile: number; rim: number };
export type Season = "winter" | "all" | "summer";
export type Tier = "good" | "better" | "best";
export type Service = "fit" | "swap" | "store";

/** Every size we list: width, then profile, then the rims it is made for. */
export const MADE: Record<number, Record<number, number[]>> = {
  155: { 65: [13, 14], 70: [13], 80: [13] },
  165: { 60: [14], 65: [14, 15], 70: [13, 14] },
  175: { 55: [15], 65: [14, 15], 70: [13, 14] },
  185: { 55: [15, 16], 60: [14, 15], 65: [14, 15] },
  195: { 45: [16], 50: [15, 16], 55: [15, 16], 65: [15] },
  205: { 40: [17, 18], 45: [16, 17], 50: [16, 17], 55: [15, 16, 17], 60: [15, 16] },
  215: { 40: [17, 18], 45: [16, 17, 18], 50: [17, 18], 55: [16, 17, 18], 60: [16, 17] },
  225: { 40: [18, 19], 45: [17, 18, 19], 50: [16, 17, 18], 55: [16, 17, 18, 19] },
  235: { 35: [19], 40: [18, 19], 45: [17, 18, 19], 55: [17, 18, 19] },
  245: { 35: [18, 19, 20], 40: [17, 18, 19], 45: [17, 18, 19] },
  255: { 35: [18, 19, 20], 40: [18, 19] },
};

export const START: Size = { width: 205, profile: 55, rim: 16 };

const keys = (o: object) => Object.keys(o).map(Number);
const nearest = (list: number[], to: number) =>
  list.reduce((a, b) => (Math.abs(b - to) < Math.abs(a - to) ? b : a));

export const widths = keys(MADE);
export const profilesFor = (width: number) => keys(MADE[width] ?? {});
export const rimsFor = (width: number, profile: number) => MADE[width]?.[profile] ?? [];

/** Moves to the closest size that is really made, so no choice is a dead end. */
export function settle(want: Size): Size {
  const profile = nearest(profilesFor(want.width), want.profile);
  return { width: want.width, profile, rim: nearest(rimsFor(want.width, profile), want.rim) };
}

export const label = (z: Size) => `${z.width}/${z.profile} R${z.rim}`;
export const wallMm = (z: Size) => (z.width * z.profile) / 100;
export const rimMm = (z: Size) => z.rim * 25.4;
export const tallMm = (z: Size) => rimMm(z) + 2 * wallMm(z);

export const FITTING = 16;
export const SWAP = 44;
export const STORAGE = 45;

export const SEASONS: { id: Season; name: string; note: string }[] = [
  { id: "winter", name: "Winter", note: "Soft in the cold, for October to Easter." },
  { id: "all", name: "All season", note: "One set all year, for mild winters." },
  { id: "summer", name: "Summer", note: "Best on warm roads, dry or wet." },
];

export const TIERS: {
  id: Tier;
  rank: string;
  maker: string;
  text: string;
  grip: string;
  noise: number;
  ready: string;
  factor: number;
}[] = [
  {
    id: "good",
    rank: "Good",
    maker: "Ferrow",
    text: "Honest and plain. Right for short trips and a second car.",
    grip: "C",
    noise: 71,
    ready: "On the shelf",
    factor: 1,
  },
  {
    id: "better",
    rank: "Better",
    maker: "Marrick",
    text: "Stops shorter in the rain. The one we put on our own van.",
    grip: "B",
    noise: 70,
    ready: "On the shelf",
    factor: 1.32,
  },
  {
    id: "best",
    rank: "Best",
    maker: "Ostrel",
    text: "Quiet on the motorway and sure in the wet. For long miles.",
    grip: "A",
    noise: 68,
    ready: "Next day",
    factor: 1.7,
  },
];

const SEASON_FACTOR: Record<Season, number> = { winter: 1.08, all: 1.05, summer: 1 };

/** Price of one tyre, before fitting, in whole pounds. */
export function each(z: Size, season: Season, tier: Tier) {
  const base = 36 + (z.width - 155) * 0.16 + (z.rim - 13) * 5 + Math.max(0, 65 - z.profile) * 0.3;
  const factor = TIERS.find((t) => t.id === tier)?.factor ?? 1;
  return Math.round(base * factor * SEASON_FACTOR[season]);
}
export const four = (z: Size, season: Season, tier: Tier) => 4 * (each(z, season, tier) + FITTING);
