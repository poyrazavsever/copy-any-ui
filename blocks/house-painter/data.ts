/** Colours, rates and free weeks of the painter. Lengths in metres, money in pounds. */

export type Paint = {
  id: string;
  name: string;
  hex: string;
  north: string;
  south: string;
  /** Two colours from the same card that sit well beside it. */
  beside: [string, string];
};

export const PAINTS: Paint[] = [
  {
    id: "plain",
    name: "Plain White",
    hex: "#f6f6f3",
    north: "Goes a little blue. Warm it up with wood and lamps.",
    south: "As bright as a wall can be. Lovely, and hard on the eyes at noon.",
    beside: ["harbour", "fog"],
  },
  {
    id: "limestone",
    name: "Limestone",
    hex: "#dcd8cc",
    north: "Turns to soft grey. Calm, but do not put it in a dark hall.",
    south: "Looks like warm stone all afternoon.",
    beside: ["fern", "plain"],
  },
  {
    id: "fog",
    name: "Fog",
    hex: "#c5ccd0",
    north: "Gets cold in here. I would talk you out of it.",
    south: "The sun takes the chill off. This is where it belongs.",
    beside: ["night", "plain"],
  },
  {
    id: "duck",
    name: "Duck Pond",
    hex: "#b4d2c9",
    north: "More grey than green, and very quiet.",
    south: "Fresh in the morning, almost mint at four.",
    beside: ["brick", "plain"],
  },
  {
    id: "pear",
    name: "Pear",
    hex: "#d0d873",
    north: "Brings in the light you do not have. A good surprise.",
    south: "Loud by lunch. One wall may be enough.",
    beside: ["night", "limestone"],
  },
  {
    id: "butter",
    name: "Butter",
    hex: "#f5d676",
    north: "The best friend of a north room.",
    south: "Strong in the sun. Try a big patch first.",
    beside: ["harbour", "plain"],
  },
  {
    id: "apricot",
    name: "Apricot",
    hex: "#f2ae7c",
    north: "Like a lamp left on. Good for kitchens.",
    south: "Glows in the evening. Keep the woodwork pale.",
    beside: ["night", "plain"],
  },
  {
    id: "rhubarb",
    name: "Rhubarb",
    hex: "#e08a90",
    north: "Goes dusty and grown-up.",
    south: "Much pinker than on the card. You have been told.",
    beside: ["brick", "limestone"],
  },
  {
    id: "brick",
    name: "Brick",
    hex: "#a84531",
    north: "Deep and snug. A dining room colour.",
    south: "Warms the whole house, even in February.",
    beside: ["limestone", "duck"],
  },
  {
    id: "fern",
    name: "Fern",
    hex: "#44704b",
    north: "Nearly black in the corners, which I like.",
    south: "Looks alive when the sun crosses it.",
    beside: ["butter", "limestone"],
  },
  {
    id: "harbour",
    name: "Harbour",
    hex: "#2a5d86",
    north: "Serious. Give it white woodwork and a good lamp.",
    south: "Clear blue until the evening, then ink.",
    beside: ["butter", "plain"],
  },
  {
    id: "night",
    name: "Night Bus",
    hex: "#23304a",
    north: "Do not fight a dark room. Paint it dark.",
    south: "Hides the television and makes pictures shine.",
    beside: ["apricot", "fog"],
  },
];

export const paint = (id: string) => PAINTS.find((p) => p.id === id) ?? PAINTS[0];

export const INK = "#14171a";

const channels = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) =>
  `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
export const mix = (a: string, b: string, t: number) => {
  const [x, y] = [channels(a), channels(b)];
  return toHex(x.map((v, i) => v + (y[i] - v) * t));
};
/** A colour seen in tinted light. */
export const lit = (a: string, light: string) => {
  const l = channels(light);
  return toHex(channels(a).map((v, i) => (v * l[i]) / 255));
};
const luminance = (hex: string) => {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/** Ink or white, whichever reads better on this colour. */
export const onColour = (hex: string) =>
  contrast(hex, INK) >= contrast(hex, "#ffffff") ? INK : "#ffffff";

/** The light of a day, from eight in the morning (0) to the lamp at night (1). */
const DAY = [
  { at: 0, tint: "#e9f1fb", sky: "#cfe3f2" },
  { at: 0.35, tint: "#ffffff", sky: "#b9dcf5" },
  { at: 0.7, tint: "#ffe2bd", sky: "#f9c58c" },
  { at: 1, tint: "#b0a2a4", sky: "#1d2740" },
];
export function daylight(t: number) {
  const i = Math.max(
    1,
    DAY.findIndex((d) => d.at >= t),
  );
  const [a, b] = [DAY[i - 1], DAY[i]];
  const k = (t - a.at) / (b.at - a.at);
  return { tint: mix(a.tint, b.tint, k), sky: mix(a.sky, b.sky, k) };
}

/* The sum */

export const RATE = {
  /** Square metres one litre covers, once. */
  cover: 12,
  coats: 2,
  tin: 2.5,
  tinPrice: 42,
  wall: 9,
  ceiling: 8,
  door: 1.9,
  window: 1.5,
};

export type Room = {
  long: number;
  wide: number;
  high: number;
  doors: number;
  windows: number;
  ceiling: boolean;
};

export function quote(r: Room) {
  const walls = Math.max(
    0,
    2 * (r.long + r.wide) * r.high - r.doors * RATE.door - r.windows * RATE.window,
  );
  const ceiling = r.ceiling ? r.long * r.wide : 0;
  // The ceiling is another colour, so its tins are counted apart.
  const tins = (area: number) => Math.ceil((area * RATE.coats) / RATE.cover / RATE.tin - 1e-9);
  const wallTins = tins(walls);
  const ceilingTins = tins(ceiling);
  const work = Math.round(walls * RATE.wall + ceiling * RATE.ceiling);
  const paintCost = (wallTins + ceilingTins) * RATE.tinPrice;
  return { walls, ceiling, wallTins, ceilingTins, work, paintCost, total: work + paintCost };
}

export const WEEKS = [
  { from: "1 March", to: "4 March", note: "A staircase in Averley" },
  { from: "8 March", to: "11 March" },
  { from: "15 March", to: "18 March", note: "Two bedrooms, Cold Fenn" },
  { from: "22 March", to: "25 March", note: "The library" },
  { from: "29 March", to: "1 April", note: "Easter, at home" },
  { from: "5 April", to: "8 April" },
  { from: "12 April", to: "15 April" },
  { from: "19 April", to: "22 April", note: "A kitchen in Hurl" },
] as { from: string; to: string; note?: string }[];

export const AREAS = ["Averley", "Cold Fenn", "Hurl", "Nether Hurl", "Starrow", "Sallow End"];
