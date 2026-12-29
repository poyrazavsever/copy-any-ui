export type Milk = "Cow" | "Goat" | "Sheep";

export type Look = {
  /** The rind from above. */
  rind: string;
  /** The rind on the side of the wheel. */
  side: string;
  paste: string;
  shade: string;
  /** Text printed on the rind. */
  ink: string;
  veins?: boolean;
};

export type Cheese = {
  id: string;
  name: string;
  style: string;
  milk: Milk;
  /** 1 mild to 5 loud. */
  strength: number;
  /** Weight of a whole wheel in grams. */
  wheel: number;
  /** Price in pounds for a kilo. */
  kilo: number;
  age: string;
  raw: boolean;
  /** Set with vegetarian rennet. */
  veg: boolean;
  text: string;
  look: Look;
};

const navy = "#14204a";
const ivory: Look = {
  rind: "#fffaf0",
  side: "#e9dfc6",
  paste: "#ffe9a3",
  shade: "#f3cf6e",
  ink: navy,
};
const ash: Look = {
  rind: "#7684b0",
  side: "#56638e",
  paste: "#fffaf0",
  shade: "#e6dfcd",
  ink: navy,
};
const gold: Look = {
  rind: "#e9a93c",
  side: "#c07f1f",
  paste: "#ffdf86",
  shade: "#f1c053",
  ink: navy,
};
const orange: Look = {
  rind: "#f47a20",
  side: "#c95508",
  paste: "#ffe08a",
  shade: "#f6c152",
  ink: navy,
};
const blue: Look = {
  rind: "#dcd6c4",
  side: "#b4ad99",
  paste: "#fff6d8",
  shade: "#ecdcaa",
  ink: navy,
  veins: true,
};

export const cheeses: Cheese[] = [
  {
    id: "milkwell",
    name: "Milkwell",
    style: "Soft, white rind",
    milk: "Cow",
    strength: 1,
    wheel: 2800,
    kilo: 26,
    age: "5 weeks",
    raw: false,
    veg: true,
    text: "Butter and mushrooms. It bulges at the edge when it is ready, and today it bulges.",
    look: ivory,
  },
  {
    id: "dray-hill",
    name: "Dray Hill",
    style: "Semi-hard, natural rind",
    milk: "Cow",
    strength: 2,
    wheel: 3600,
    kilo: 27,
    age: "4 months",
    raw: false,
    veg: true,
    text: "Supple, a little earthy, hazelnut near the rind. The one children steal.",
    look: { ...ash, rind: "#b9b6ad", side: "#918d82", paste: "#ffe9a3", shade: "#f3cf6e" },
  },
  {
    id: "long-alder",
    name: "Long Alder",
    style: "Hard mountain cheese",
    milk: "Cow",
    strength: 3,
    wheel: 5500,
    kilo: 34,
    age: "14 months",
    raw: true,
    veg: false,
    text: "Roasted nuts, warm broth, a crunch of tiny crystals. Melts like a dream too.",
    look: gold,
  },
  {
    id: "saffron-ditch",
    name: "Saffron Ditch",
    style: "Washed rind",
    milk: "Cow",
    strength: 4,
    wheel: 4800,
    kilo: 32,
    age: "10 weeks",
    raw: false,
    veg: true,
    text: "Wiped with brine twice a week until it turns orange. Smells of the farmyard, tastes of bacon.",
    look: orange,
  },
  {
    id: "nightjar",
    name: "Nightjar",
    style: "Blue",
    milk: "Cow",
    strength: 5,
    wheel: 3000,
    kilo: 31,
    age: "12 weeks",
    raw: false,
    veg: true,
    text: "Creamy first, then pepper. Needles let the air in, and the blue follows the holes.",
    look: blue,
  },
  {
    id: "pale-kid",
    name: "Pale Kid",
    style: "Fresh, rolled in ash",
    milk: "Goat",
    strength: 1,
    wheel: 1500,
    kilo: 30,
    age: "10 days",
    raw: false,
    veg: true,
    text: "Lemon, yoghurt, clean as a cold morning. Lovely with honey and warm bread.",
    look: ash,
  },
  {
    id: "thistle-end",
    name: "Thistle End",
    style: "Soft, white rind",
    milk: "Goat",
    strength: 2,
    wheel: 1600,
    kilo: 33,
    age: "4 weeks",
    raw: false,
    veg: true,
    text: "Chalky in the heart, running under the rind. Fresh cream with a hint of almond.",
    look: { ...ivory, paste: "#fffdf4", shade: "#ece3cd" },
  },
  {
    id: "stonecrop",
    name: "Stonecrop",
    style: "Hard, brushed rind",
    milk: "Goat",
    strength: 3,
    wheel: 4000,
    kilo: 36,
    age: "7 months",
    raw: false,
    veg: true,
    text: "Dense and bone white. Sweet at first, then dry herbs. Shave it over a salad.",
    look: { ...gold, rind: "#d8c08a", side: "#ab9159", paste: "#fffaf0", shade: "#e9dfc6" },
  },
  {
    id: "ember",
    name: "Ember",
    style: "Washed rind",
    milk: "Goat",
    strength: 4,
    wheel: 1400,
    kilo: 35,
    age: "6 weeks",
    raw: true,
    veg: false,
    text: "A small sticky wheel with a big voice. Savoury, meaty, silky inside.",
    look: { ...orange, rind: "#ff9a3d", side: "#d56a10", paste: "#fff3cf", shade: "#f2d892" },
  },
  {
    id: "fern-fold",
    name: "Fern Fold",
    style: "Semi-hard, young",
    milk: "Sheep",
    strength: 2,
    wheel: 3000,
    kilo: 34,
    age: "3 months",
    raw: false,
    veg: false,
    text: "Sheep's milk is rich in fat, so even a young cheese feels round. Sweet, grassy, easy.",
    look: { ...gold, rind: "#f6cf6b", side: "#d2a23a", paste: "#fff3c9", shade: "#f0d78d" },
  },
  {
    id: "old-drover",
    name: "Old Drover",
    style: "Hard, oiled rind",
    milk: "Sheep",
    strength: 3,
    wheel: 3200,
    kilo: 38,
    age: "10 months",
    raw: true,
    veg: false,
    text: "Toffee, roast lamb, a pinch of salt. Break it, do not slice it. Good with quince.",
    look: { ...gold, rind: "#b9722a", side: "#8c4f14" },
  },
  {
    id: "low-tide",
    name: "Low Tide",
    style: "Blue",
    milk: "Sheep",
    strength: 5,
    wheel: 2600,
    kilo: 37,
    age: "4 months",
    raw: true,
    veg: false,
    text: "Salty, sharp, sweet at the end. The last one on every board, and the first to run out.",
    look: { ...blue, rind: "#f1ead6", side: "#c9c0a6" },
  },
];

export const milks: Milk[] = ["Cow", "Goat", "Sheep"];
export const strengths = ["Mild", "Gentle", "Full", "Strong", "Loud"];

export function cheeseOf(id: string) {
  const found = cheeses.find((c) => c.id === id);
  if (!found) throw new Error(`No cheese called ${id}`);
  return found;
}

/** Pence, so that every sum on the page adds up. */
export function priceOf(cheese: Cheese, grams: number) {
  return Math.round((grams * cheese.kilo) / 10);
}

export function pounds(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export function weight(grams: number) {
  return grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(2)} kg`;
}

export const gramsAt = (cheese: Cheese, angle: number) => Math.round((angle / 360) * cheese.wheel);
export const angleFor = (cheese: Cheese, grams: number) => (grams / cheese.wheel) * 360;

export type Piece = { key: string; cheese: string; grams: number };

export const mostPieces = 5;

export function addUp(pieces: Piece[]) {
  let grams = 0;
  let pence = 0;
  for (const p of pieces) {
    grams += p.grams;
    pence += priceOf(cheeseOf(p.cheese), p.grams);
  }
  return { grams, pence };
}

export const servings = [
  { id: "before", name: "Before dinner", grams: 50 },
  { id: "after", name: "After dinner", grams: 90 },
  { id: "instead", name: "Instead of dinner", grams: 220 },
] as const;

export type Serving = (typeof servings)[number]["id"];

/** Our favourites first: the board takes from the top and keeps the kinds apart. */
const favourites = [
  "long-alder",
  "thistle-end",
  "nightjar",
  "saffron-ditch",
  "old-drover",
  "stonecrop",
  "milkwell",
  "dray-hill",
  "pale-kid",
];

/** A board for a table: which cheeses, how much of each, mildest first. */
export function boardFor(guests: number, serving: Serving, veg: boolean, noBlue: boolean): Piece[] {
  const each = servings.find((x) => x.id === serving)?.grams ?? 90;
  const count = guests <= 3 ? 3 : guests <= 6 ? 4 : 5;
  const grams = Math.round((guests * each) / count / 10) * 10;
  return favourites
    .map(cheeseOf)
    .filter((c) => (!veg || c.veg) && (!noBlue || !c.look.veins))
    .slice(0, count)
    .sort((a, b) => a.strength - b.strength)
    .map((c) => ({ key: c.id, cheese: c.id, grams }));
}
