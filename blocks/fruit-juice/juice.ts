/** Everything the bar knows: fruit, sizes, house mixes, and how colours mix in a glass. */

export type FruitKey =
  | "orange"
  | "lemon"
  | "pineapple"
  | "carrot"
  | "watermelon"
  | "strawberry"
  | "beetroot"
  | "apple"
  | "kiwi"
  | "cucumber";

export type Fruit = {
  key: FruitKey;
  name: string;
  taste: string;
  /** Colour of the pressed juice. */
  juice: string;
  /** How strongly it stains a mix. */
  stain: number;
  /** Typical values for 100 ml, rounded. */
  kcal: number;
  sugars: number;
  variety: string;
  from: string;
  day: "Monday" | "Wednesday" | "Friday";
};

export const FRUIT: Fruit[] = [
  {
    key: "orange",
    name: "Orange",
    taste: "bright",
    juice: "#ff9f1c",
    stain: 1,
    kcal: 45,
    sugars: 8.4,
    variety: "Valencia Late",
    from: "Valencia, Spain",
    day: "Monday",
  },
  {
    key: "lemon",
    name: "Lemon",
    taste: "sharp",
    juice: "#ffe45c",
    stain: 0.8,
    kcal: 22,
    sugars: 2.5,
    variety: "Verna",
    from: "Murcia, Spain",
    day: "Monday",
  },
  {
    key: "pineapple",
    name: "Pineapple",
    taste: "tangy",
    juice: "#ffcf3a",
    stain: 1,
    kcal: 53,
    sugars: 10,
    variety: "MD2",
    from: "Costa Rica",
    day: "Wednesday",
  },
  {
    key: "carrot",
    name: "Carrot",
    taste: "mellow",
    juice: "#ff7a1a",
    stain: 1,
    kcal: 40,
    sugars: 3.9,
    variety: "Nantes",
    from: "Suffolk",
    day: "Monday",
  },
  {
    key: "watermelon",
    name: "Melon",
    taste: "light",
    juice: "#ff5f63",
    stain: 0.8,
    kcal: 30,
    sugars: 6.2,
    variety: "Seeded watermelon",
    from: "Almería, Spain",
    day: "Friday",
  },
  {
    key: "strawberry",
    name: "Strawberry",
    taste: "jammy",
    juice: "#f0304a",
    stain: 1.2,
    kcal: 32,
    sugars: 4.9,
    variety: "Elsanta",
    from: "Kent",
    day: "Friday",
  },
  {
    key: "beetroot",
    name: "Beetroot",
    taste: "earthy",
    juice: "#a0104f",
    stain: 1.4,
    kcal: 40,
    sugars: 8,
    variety: "Boltardy",
    from: "Lincolnshire",
    day: "Wednesday",
  },
  {
    key: "apple",
    name: "Apple",
    taste: "crisp",
    juice: "#dade68",
    stain: 0.7,
    kcal: 46,
    sugars: 9.6,
    variety: "Granny Smith",
    from: "South Africa",
    day: "Monday",
  },
  {
    key: "kiwi",
    name: "Kiwi",
    taste: "tart",
    juice: "#8cc22f",
    stain: 1,
    kcal: 61,
    sugars: 9,
    variety: "Hayward",
    from: "New Zealand",
    day: "Wednesday",
  },
  {
    key: "cucumber",
    name: "Cucumber",
    taste: "cool",
    juice: "#b4e08c",
    stain: 0.8,
    kcal: 12,
    sugars: 1.5,
    variety: "Glasshouse",
    from: "Essex",
    day: "Friday",
  },
];

export const BY_KEY = Object.fromEntries(FRUIT.map((f) => [f.key, f])) as Record<FruitKey, Fruit>;

export const MAX_PARTS = 5;

export type SizeKey = "short" | "regular" | "large";
export const SIZES: { key: SizeKey; name: string; ml: number; pence: number; scale: number }[] = [
  { key: "short", name: "Short", ml: 150, pence: 260, scale: 0.84 },
  { key: "regular", name: "Regular", ml: 300, pence: 440, scale: 0.92 },
  { key: "large", name: "Large", ml: 450, pence: 580, scale: 1 },
];
export const YOGHURT = 70;
export const TOAST = 220;
export const MORNING = 520;
export const LITRE = 1300;

export const sizeOf = (key: SizeKey) => SIZES.find((x) => x.key === key) ?? SIZES[1];
export const pounds = (pence: number) =>
  pence % 100 === 0 && pence >= 1000 ? `£${pence / 100}` : `£${(pence / 100).toFixed(2)}`;

export type HouseMix = { no: number; name: string; parts: [FruitKey, number][] };

/** Number 7 is missing on purpose: it belongs to the visitor. */
export const HOUSE: HouseMix[] = [
  {
    no: 1,
    name: "First Train",
    parts: [
      ["orange", 3],
      ["carrot", 1],
      ["lemon", 1],
    ],
  },
  {
    no: 2,
    name: "Red Bicycle",
    parts: [
      ["beetroot", 2],
      ["apple", 2],
      ["lemon", 1],
    ],
  },
  {
    no: 3,
    name: "Long Grass",
    parts: [
      ["cucumber", 3],
      ["apple", 1],
      ["kiwi", 1],
    ],
  },
  {
    no: 4,
    name: "Deckchair",
    parts: [
      ["watermelon", 4],
      ["lemon", 1],
    ],
  },
  {
    no: 5,
    name: "Slow Monday",
    parts: [
      ["carrot", 3],
      ["orange", 1],
      ["apple", 1],
    ],
  },
  {
    no: 6,
    name: "Loud Shirt",
    parts: [
      ["pineapple", 3],
      ["strawberry", 2],
    ],
  },
  {
    no: 8,
    name: "Green Light",
    parts: [
      ["kiwi", 3],
      ["pineapple", 2],
    ],
  },
  {
    no: 9,
    name: "Big Blush",
    parts: [
      ["strawberry", 3],
      ["beetroot", 1],
      ["orange", 1],
    ],
  },
];

export const spread = (parts: [FruitKey, number][]): FruitKey[] =>
  parts.flatMap(([key, n]) => Array.from({ length: n }, () => key));

export const tally = (keys: FruitKey[]): [FruitKey, number][] => {
  const out: [FruitKey, number][] = [];
  for (const key of keys) {
    const hit = out.find((x) => x[0] === key);
    if (hit) hit[1] += 1;
    else out.push([key, 1]);
  }
  return out;
};

/* ---------- colour ---------- */

export type RGB = [number, number, number];
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toS = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export const rgb = (hex: string): RGB => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];
const lin = (hex: string) => rgb(hex).map((v) => toLin(v / 255)) as RGB;
const hexOf = (c: number[]) =>
  `#${c
    .map((v) =>
      Math.round(toS(clamp(v)) * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
const lum = (c: number[]) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(lin(a)), lum(lin(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Juices absorb light, so they multiply: a weighted geometric mean of the parts. */
export function mixColour(keys: FruitKey[], yoghurt = false): string {
  if (keys.length === 0) return "#f7dcb4";
  const sum = [0, 0, 0];
  let weight = 0;
  for (const key of keys) {
    const f = BY_KEY[key];
    weight += f.stain;
    lin(f.juice).forEach((v, i) => {
      sum[i] += f.stain * Math.log(Math.max(v, 0.004));
    });
  }
  const juice = sum.map((v) => Math.exp(v / weight));
  if (!yoghurt) return hexOf(juice);
  const milk = lin("#fff7ec");
  return hexOf(juice.map((v, i) => v * 0.64 + milk[i] * 0.36));
}

export const AA = 4.7;

/** The page wears the juice. The ink is a dark or a pale version of it, whichever reads better. */
export function wear(juice: string) {
  let page = lin(juice);
  const k = 0.014 / Math.max(lum(page), 0.001);
  const deep = hexOf(page.map((v) => v * Math.min(k, 0.4)));
  const light = hexOf(page.map((v) => v * 0.07 + 0.93));
  let bg = hexOf(page);
  // A middling colour goes a little brighter or a little darker, whichever is the shorter way.
  const near = lum(page);
  const up = 0.05 * AA + 0.014 * AA - 0.05 - near;
  const down = near - ((lum(lin(light)) + 0.05) / AA - 0.05);
  while (Math.max(contrast(bg, deep), contrast(bg, light)) < AA) {
    page = page.map((v) => (up < down ? v * 1.02 + 0.004 : v * 0.98)) as RGB;
    bg = hexOf(page);
  }
  const pale = `#${rgb(juice)
    .map((v) =>
      Math.round(v * 0.1 + 255 * 0.9)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
  return { bg, ink: contrast(bg, deep) >= contrast(bg, light) ? deep : light, pale, deep };
}

/* ---------- words and sums ---------- */

const YOGHURT_SHARE = 0.2;

export function facts(keys: FruitKey[], size: SizeKey, yoghurt: boolean) {
  if (keys.length === 0) return { kcal: 0, sugars: 0 };
  const per = (pick: "kcal" | "sugars", milk: number) => {
    const fruit = keys.reduce((n, key) => n + BY_KEY[key][pick], 0) / keys.length;
    const all = yoghurt ? fruit * (1 - YOGHURT_SHARE) + milk * YOGHURT_SHARE : fruit;
    return (all * sizeOf(size).ml) / 100;
  };
  return { kcal: Math.round(per("kcal", 61) / 5) * 5, sugars: Math.round(per("sugars", 4.7)) };
}

export function taste(keys: FruitKey[]) {
  const words = tally(keys)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key]) => BY_KEY[key].taste);
  const line = words.join(" and ");
  return line ? `${line[0].toUpperCase()}${line.slice(1)}.` : "";
}
