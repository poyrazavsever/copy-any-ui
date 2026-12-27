/** The twelve teas, and the small sums that turn water and time into colour and taste. */

export type Kind = "White" | "Green" | "Oolong" | "Black" | "Dark" | "Herbal";

export type Tea = {
  id: string;
  name: string;
  kind: Kind;
  place: string;
  /** Water in °C, time in minutes, leaf in grams for a 200 ml cup. */
  water: number;
  minutes: number;
  grams: number;
  /** 0 is a whisper, 1 is a shout. Its place from left to right on the map. */
  strength: number;
  taste: string;
  fact: string;
  /** How much red, green and blue light a full cup swallows. */
  dye: [number, number, number];
  /** Wet leaves: light side, dark side, and how far they open. */
  leaf: { light: string; dark: string; opens: number };
  /** 0 never turns bitter, 1 turns quickly. */
  bite: number;
};

export const teas: Tea[] = [
  {
    id: "gyokuro",
    name: "Gyokuro",
    kind: "Green",
    place: "Uji, Japan",
    water: 60,
    minutes: 2,
    grams: 6,
    strength: 0.64,
    taste: "Broth, sea air, sweet peas",
    fact: "The bushes are shaded for about three weeks before picking.",
    dye: [0.3, 0.16, 0.92],
    leaf: { light: "#5d8a35", dark: "#38611f", opens: 0.7 },
    bite: 1,
  },
  {
    id: "sencha",
    name: "Sencha",
    kind: "Green",
    place: "Shizuoka, Japan",
    water: 70,
    minutes: 2,
    grams: 4,
    strength: 0.42,
    taste: "Cut grass, a clean edge",
    fact: "Steamed soon after picking, which keeps it green.",
    dye: [0.24, 0.17, 1.05],
    leaf: { light: "#729a3c", dark: "#456d24", opens: 0.75 },
    bite: 1,
  },
  {
    id: "silver-needle",
    name: "Silver Needle",
    kind: "White",
    place: "Fujian, China",
    water: 75,
    minutes: 5,
    grams: 5,
    strength: 0.07,
    taste: "Melon, hay, very quiet",
    fact: "Only the unopened buds, still covered in fine hair.",
    dye: [0.07, 0.17, 0.62],
    leaf: { light: "#b4b88c", dark: "#858c5f", opens: 0.35 },
    bite: 0.4,
  },
  {
    id: "longjing",
    name: "Longjing",
    kind: "Green",
    place: "Hangzhou, China",
    water: 80,
    minutes: 3,
    grams: 4,
    strength: 0.29,
    taste: "Chestnut, warm butter",
    fact: "Pressed flat by hand in a hot pan.",
    dye: [0.13, 0.17, 0.85],
    leaf: { light: "#97a748", dark: "#66772c", opens: 0.8 },
    bite: 0.8,
  },
  {
    id: "jasmine",
    name: "Jasmine Green",
    kind: "Green",
    place: "Fuzhou, China",
    water: 80,
    minutes: 3,
    grams: 4,
    strength: 0.53,
    taste: "Night flowers, soft green",
    fact: "Scented with fresh blossoms, which open after dark.",
    dye: [0.13, 0.26, 1.15],
    leaf: { light: "#7f8f45", dark: "#52632a", opens: 0.8 },
    bite: 0.9,
  },
  {
    id: "white-peony",
    name: "White Peony",
    kind: "White",
    place: "Fujian, China",
    water: 85,
    minutes: 4,
    grams: 5,
    strength: 0.16,
    taste: "Pear skin, dry flowers",
    fact: "One bud and the first two leaves, withered and dried.",
    dye: [0.1, 0.3, 1],
    leaf: { light: "#a3a06a", dark: "#6e7043", opens: 0.95 },
    bite: 0.5,
  },
  {
    id: "darjeeling",
    name: "Darjeeling",
    kind: "Black",
    place: "West Bengal, India",
    water: 90,
    minutes: 3,
    grams: 4,
    strength: 0.37,
    taste: "Muscat grape, green wood",
    fact: "First flush: the first picking of the year, in early spring.",
    dye: [0.14, 0.52, 1.75],
    leaf: { light: "#8d7a3c", dark: "#5b4a22", opens: 0.8 },
    bite: 0.9,
  },
  {
    id: "tieguanyin",
    name: "Tieguanyin",
    kind: "Oolong",
    place: "Anxi, China",
    water: 90,
    minutes: 3,
    grams: 5,
    strength: 0.55,
    taste: "Orchid, fresh cream",
    fact: "Rolled into tight beads that open into whole leaves.",
    dye: [0.14, 0.36, 1.4],
    leaf: { light: "#6f8a40", dark: "#435c25", opens: 1 },
    bite: 0.5,
  },
  {
    id: "wuyi",
    name: "Wuyi Rock",
    kind: "Oolong",
    place: "Wuyi Mountains, China",
    water: 95,
    minutes: 4,
    grams: 5,
    strength: 0.71,
    taste: "Charcoal, dark honey",
    fact: "Grown among cliffs and roasted over charcoal.",
    dye: [0.3, 1.05, 2.6],
    leaf: { light: "#6d5130", dark: "#432f1a", opens: 0.9 },
    bite: 0.6,
  },
  {
    id: "assam",
    name: "Assam",
    kind: "Black",
    place: "Brahmaputra valley, India",
    water: 95,
    minutes: 4,
    grams: 4,
    strength: 1,
    taste: "Malt, copper, breakfast",
    fact: "Grown almost at sea level, in heat and heavy rain.",
    dye: [0.38, 1.5, 3.3],
    leaf: { light: "#8a4d25", dark: "#552a12", opens: 0.75 },
    bite: 1,
  },
  {
    id: "pu-erh",
    name: "Ripe Pu-erh",
    kind: "Dark",
    place: "Yunnan, China",
    water: 100,
    minutes: 5,
    grams: 4,
    strength: 0.86,
    taste: "Wet earth, cocoa, no edges",
    fact: "Piled damp for weeks, so that it ferments.",
    dye: [1.05, 2.45, 3.6],
    leaf: { light: "#4f3423", dark: "#2e1c12", opens: 0.7 },
    bite: 0.25,
  },
  {
    id: "rooibos",
    name: "Rooibos",
    kind: "Herbal",
    place: "Cederberg, South Africa",
    water: 100,
    minutes: 6,
    grams: 4,
    strength: 0.47,
    taste: "Vanilla, warm wood",
    fact: "A shrub, not a tea plant. No caffeine, and it does not turn bitter.",
    dye: [0.3, 1.62, 2.7],
    leaf: { light: "#a3431c", dark: "#74290d", opens: 0.12 },
    bite: 0,
  },
];

export const teaById = (id: string) => teas.find((t) => t.id === id) ?? teas[0];
export const words = ["Zero", "One", "Two", "Three", "Four", "Five", "Six"];
/** The slider in the hero ends here. */
export const LONGEST = 10;

/** Light that comes through `amount` of a full cup, as numbers from 0 to 1. */
export const through = (tea: Tea, amount: number) =>
  tea.dye.map((k) => Math.exp(-k * amount)) as [number, number, number];

export const teaColour = (tea: Tea, amount = 1) =>
  `rgb(${through(tea, amount)
    .map((v) => Math.round(v * 255))
    .join(" ")})`;

/** Cooler water needs longer: every 12 degrees less doubles the time. This is our house rule, and never
 * less than half a minute. */
export const minutesFor = (tea: Tea, water: number, strength = 1) =>
  Math.max(0.5, tea.minutes * 2 ** ((tea.water - water) / 12) * strength);

/** How much has come out of the leaves: 1 at the right moment, a little more later. */
export const strengthAt = (minutes: number, right: number) => {
  const part = Math.max(0, minutes) / right;
  return 1.25 * (1 - Math.exp(-1.609 * part)) + 0.12 * Math.max(0, part - 1);
};

/** 0 to 1. Starts when the leaves stay in too long, sooner when the water was too hot. */
export const bitterAt = (tea: Tea, minutes: number, right: number, water = tea.water) => {
  const over = Math.max(0, minutes / right - 1.08) * 0.62;
  const hot = Math.max(0, water - tea.water - 4) / 40;
  return Math.min(1, tea.bite * (over + hot * Math.min(1, minutes / right)));
};

export const verdict = (tea: Tea, minutes: number, right: number) => {
  const part = minutes / right;
  if (part < 0.45) return "Too soon";
  if (part < 0.88) return "Nearly there";
  if (part <= 1.12) return "Drink it now";
  const bitter = bitterAt(tea, minutes, right);
  if (!tea.bite) return "Still sweet, take your time";
  if (bitter < 0.2) return "A little strong";
  return bitter < 0.55 ? "Turning bitter" : "Bitter. Pour it again";
};

export const clock = (seconds: number) => {
  const all = Math.max(0, Math.round(seconds));
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`;
};
