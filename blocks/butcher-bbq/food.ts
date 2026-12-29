export type Hunger = "light" | "normal" | "wolf";
export type Guests = { adults: number; children: number; noMeat: number };
export type Shape =
  | "sausage"
  | "merguez"
  | "burger"
  | "drumstick"
  | "thigh"
  | "chop"
  | "steak"
  | "skewer"
  | "mushroom"
  | "corn"
  | "pepper";

export type Food = {
  id: string;
  one: string;
  many: string;
  shape: Shape;
  /** Raw weight of one piece in grams. */
  grams: number;
  /** Pence per kilo. */
  perKilo: number;
  /** Minutes before eating. */
  on: number;
  off: number;
  how: string;
  /** Body, light and detail colour, raw and grilled. */
  raw: [string, string, string];
  done: [string, string, string];
};

export type RowId = "noMeat" | "sausages" | "burgers" | "chops" | "chicken" | "veg";
type Rate = Record<Hunger, number>;
type Row = {
  id: RowId;
  options: [Food, Food];
  /** Raw grams for one person of each group. */
  adult?: Rate;
  child?: Rate;
  noMeat?: Rate;
};

const rate = (light: number, normal: number, wolf: number): Rate => ({ light, normal, wolf });

/** In the order they lie on the grate: food without meat keeps its own edge. */
export const ROWS: Row[] = [
  {
    id: "noMeat",
    noMeat: rate(140, 210, 280),
    options: [
      {
        id: "skewer",
        one: "halloumi skewer",
        many: "halloumi skewers",
        shape: "skewer",
        grams: 140,
        perKilo: 1800,
        on: 11,
        off: 2,
        how: "On a clean edge of the grate",
        raw: ["#fff6e0", "#ffffff", "#4f8a3c"],
        done: ["#f7dc9c", "#fff0c6", "#4a7c36"],
      },
      {
        id: "mushroom",
        one: "flat mushroom",
        many: "flat mushrooms",
        shape: "mushroom",
        grams: 90,
        perKilo: 900,
        on: 15,
        off: 2,
        how: "On a clean edge of the grate, turn once",
        raw: ["#ecd9c3", "#fbf1e4", "#a98468"],
        done: ["#c99b6d", "#e6c198", "#7a4b30"],
      },
    ],
  },
  {
    id: "sausages",
    adult: rate(45, 90, 135),
    child: rate(45, 90, 90),
    options: [
      {
        id: "pork",
        one: "pork and fennel sausage",
        many: "pork and fennel sausages",
        shape: "sausage",
        grams: 90,
        perKilo: 1250,
        on: 26,
        off: 5,
        how: "Medium heat, turn often",
        raw: ["#f0aca0", "#fbd3c9", "#d98577"],
        done: ["#c9672f", "#e9964f", "#92431c"],
      },
      {
        id: "merguez",
        one: "lamb merguez",
        many: "lamb merguez",
        shape: "merguez",
        grams: 60,
        perKilo: 1600,
        on: 17,
        off: 5,
        how: "Medium heat, turn often",
        raw: ["#dd5f4a", "#f08d77", "#b53f2e"],
        done: ["#b04420", "#da7038", "#7a2a12"],
      },
    ],
  },
  {
    id: "burgers",
    adult: rate(75, 75, 75),
    child: rate(75, 75, 75),
    options: [
      {
        id: "beef",
        one: "beef burger",
        many: "beef burgers",
        shape: "burger",
        grams: 150,
        perKilo: 1400,
        on: 17,
        off: 3,
        how: "Hot, turn once, do not press",
        raw: ["#d8504a", "#ef8178", "#b03631"],
        done: ["#96502e", "#bd7444", "#6c351c"],
      },
      {
        id: "lamb-burger",
        one: "lamb and mint burger",
        many: "lamb and mint burgers",
        shape: "burger",
        grams: 150,
        perKilo: 1700,
        on: 17,
        off: 3,
        how: "Hot, turn once, do not press",
        raw: ["#e27a70", "#f3a69d", "#5c8a44"],
        done: ["#ab6a3e", "#cf905a", "#4d6b2c"],
      },
    ],
  },
  {
    id: "chops",
    adult: rate(50, 100, 100),
    options: [
      {
        id: "chop",
        one: "lamb cutlet",
        many: "lamb cutlets",
        shape: "chop",
        grams: 100,
        perKilo: 2200,
        on: 16,
        off: 7,
        how: "Very hot, then rest under foil",
        raw: ["#d4423f", "#fbe3da", "#fff6ea"],
        done: ["#b35a35", "#f0c078", "#fff1da"],
      },
      {
        id: "steak",
        one: "flat iron steak",
        many: "flat iron steaks",
        shape: "steak",
        grams: 150,
        perKilo: 2400,
        on: 15,
        off: 8,
        how: "Very hot, then rest under foil",
        raw: ["#c62f35", "#fbe0d8", "#e8787a"],
        done: ["#a04c2c", "#edb871", "#c67445"],
      },
    ],
  },
  {
    id: "chicken",
    adult: rate(60, 60, 120),
    options: [
      {
        id: "drumstick",
        one: "chicken drumstick",
        many: "chicken drumsticks",
        shape: "drumstick",
        grams: 120,
        perKilo: 650,
        on: 45,
        off: 7,
        how: "Beside the coals, lid on",
        raw: ["#f8cfb6", "#ffe9dc", "#fff8ec"],
        done: ["#e09334", "#f7bf62", "#fff1da"],
      },
      {
        id: "thigh",
        one: "boneless chicken thigh",
        many: "boneless chicken thighs",
        shape: "thigh",
        grams: 120,
        perKilo: 1150,
        on: 24,
        off: 7,
        how: "Medium heat, turn often",
        raw: ["#f6c3ac", "#ffe2d5", "#e6a48a"],
        done: ["#dc8a30", "#f5b95c", "#b0641c"],
      },
    ],
  },
  {
    id: "veg",
    adult: rate(60, 60, 90),
    child: rate(60, 60, 90),
    noMeat: rate(60, 60, 90),
    options: [
      {
        id: "corn",
        one: "half corn cob",
        many: "half corn cobs",
        shape: "corn",
        grams: 125,
        perKilo: 500,
        on: 24,
        off: 4,
        how: "Medium heat, a quarter turn every 5 min",
        raw: ["#f0bb2a", "#ffe27a", "#dba012"],
        done: ["#d99512", "#ffcb3d", "#b87608"],
      },
      {
        id: "pepper",
        one: "half red pepper",
        many: "half red peppers",
        shape: "pepper",
        grams: 90,
        perKilo: 600,
        on: 18,
        off: 4,
        how: "Medium heat, skin side down first",
        raw: ["#ea3323", "#ff8069", "#5c9440"],
        done: ["#d83a1e", "#f58a5c", "#507a35"],
      },
    ],
  },
];

export const LIMITS: Record<keyof Guests, [number, number]> = {
  adults: [1, 10],
  children: [0, 6],
  noMeat: [0, 4],
};

export type Line = {
  row: RowId;
  food: Food;
  other: Food;
  pieces: number;
  grams: number;
  /** Raw grams for each person who eats from this line. */
  each: number;
  pence: number;
};

export function linesFor(guests: Guests, hunger: Hunger, swapped: RowId[]): Line[] {
  return ROWS.flatMap((row) => {
    let want = 0;
    let people = 0;
    for (const who of ["adults", "children", "noMeat"] as const) {
      const share = { adults: row.adult, children: row.child, noMeat: row.noMeat }[who];
      if (!share) continue;
      want += guests[who] * share[hunger];
      people += guests[who];
    }
    if (!want) return [];
    const flip = swapped.includes(row.id);
    const food = row.options[flip ? 1 : 0];
    const pieces = Math.ceil(want / food.grams);
    const grams = pieces * food.grams;
    return [
      {
        row: row.id,
        food,
        other: row.options[flip ? 0 : 1],
        pieces,
        grams,
        each: Math.round(grams / people),
        pence: Math.round((grams * food.perKilo) / 1000),
      },
    ];
  });
}

export type ExtraId = "lemon" | "paprika" | "soy" | "lump" | "briq" | "logs";
export const EXTRAS: Record<ExtraId, { name: string; pence: number }> = {
  lemon: { name: "Lemon and oregano marinade", pence: 350 },
  paprika: { name: "Paprika and garlic marinade", pence: 350 },
  soy: { name: "Soy, ginger and honey marinade", pence: 350 },
  lump: { name: "Lumpwood charcoal, 5 kg", pence: 1100 },
  briq: { name: "Briquettes, 5 kg", pence: 950 },
  logs: { name: "Kiln-dried oak, one net", pence: 800 },
};
export const EXTRA_IDS = Object.keys(EXTRAS) as ExtraId[];

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;
export const weight = (g: number) => (g < 1000 ? `${g} g` : `${(g / 1000).toFixed(2)} kg`);
export const capital = (t: string) => t[0].toUpperCase() + t.slice(1);
export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
