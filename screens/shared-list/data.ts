import type { ImageSource } from "expo-image";

export type Who = "nell" | "otto";
export const NAMES: Record<Who, string> = { nell: "Nell", otto: "Otto" };
/** Whoever holds this phone: new things on the list get this name. */
export const ME: Who = "nell";

/** The aisles in the order you walk past them. */
export const AISLES = [
  { id: "veg", name: "Fruit and veg" },
  { id: "bakery", name: "Bakery" },
  { id: "fridge", name: "Fridge" },
  { id: "cupboard", name: "Cupboard" },
  { id: "house", name: "Household" },
  { id: "other", name: "Somewhere else" },
] as const;
export type AisleId = (typeof AISLES)[number]["id"];

/** A thing the app knows: where it stands and what one costs, in cents. */
export type Good = { id: string; name: string; aisle: AisleId; cents: number; picture?: number };

export const GOODS: Good[] = [
  {
    id: "tomato",
    name: "Tomatoes",
    aisle: "veg",
    cents: 65,
    picture: require("./pictures/tomato.webp"),
  },
  {
    id: "courgette",
    name: "Courgettes",
    aisle: "veg",
    cents: 90,
    picture: require("./pictures/courg.webp"),
  },
  { id: "kale", name: "Kale", aisle: "veg", cents: 240, picture: require("./pictures/kale.webp") },
  {
    id: "carrot",
    name: "Carrots",
    aisle: "veg",
    cents: 180,
    picture: require("./pictures/carrot.webp"),
  },
  {
    id: "lemon",
    name: "Lemons",
    aisle: "veg",
    cents: 55,
    picture: require("./pictures/lemon.webp"),
  },
  { id: "onion", name: "Onions", aisle: "veg", cents: 35 },
  { id: "potato", name: "Potatoes", aisle: "veg", cents: 220 },
  { id: "apple", name: "Apples", aisle: "veg", cents: 60 },
  { id: "garlic", name: "Garlic", aisle: "veg", cents: 80 },
  {
    id: "bread",
    name: "Sourdough",
    aisle: "bakery",
    cents: 450,
    picture: require("./pictures/bread.webp"),
  },
  { id: "buns", name: "Buns", aisle: "bakery", cents: 70 },
  {
    id: "eggs",
    name: "Eggs",
    aisle: "fridge",
    cents: 340,
    picture: require("./pictures/eggs.webp"),
  },
  { id: "oat-milk", name: "Oat milk", aisle: "fridge", cents: 195 },
  { id: "butter", name: "Butter", aisle: "fridge", cents: 280 },
  { id: "yogurt", name: "Yogurt", aisle: "fridge", cents: 210 },
  { id: "coffee", name: "Coffee", aisle: "cupboard", cents: 740 },
  { id: "beans", name: "Tinned beans", aisle: "cupboard", cents: 90 },
  { id: "rice", name: "Rice", aisle: "cupboard", cents: 290 },
  { id: "pasta", name: "Pasta", aisle: "cupboard", cents: 160 },
  { id: "soap", name: "Dish soap", aisle: "house", cents: 320 },
  { id: "bags", name: "Bin bags", aisle: "house", cents: 250 },
];

/** One line on the list. `cents` is what the whole line costs, all pieces together. */
export type Item = {
  key: string;
  good?: string;
  name: string;
  aisle: AisleId;
  picture?: ImageSource | number;
  count: number;
  cents: number;
  by: Who;
  /** Who pays for it at the till. */
  pays: Who | "both";
  done: boolean;
};

const line = (id: string, count: number, by: Who, more: Partial<Item> = {}): Item => ({
  ...make(goodOf(id), count, by),
  key: id,
  ...more,
});

/** What is on the list when the app opens. */
export const LIST: Item[] = [
  line("onion", 4, "otto", { done: true }),
  line("tomato", 4, "nell", { pays: "nell" }),
  line("courgette", 2, "otto"),
  line("potato", 1, "nell"),
  line("bread", 1, "nell"),
  line("oat-milk", 2, "otto"),
  line("butter", 1, "nell"),
  line("coffee", 1, "nell", { pays: "nell" }),
  line("beans", 3, "otto"),
  line("soap", 1, "otto"),
];

/** Bought every week: how many days it lasts, and how many of those are left. */
export const USUAL = [
  { id: "eggs", count: 1, lasts: 7, left: 1 },
  { id: "kale", count: 1, lasts: 5, left: 2 },
  { id: "carrot", count: 1, lasts: 10, left: 4 },
  { id: "bread", count: 1, lasts: 4, left: 0 },
  { id: "tomato", count: 4, lasts: 6, left: 1 },
  { id: "courgette", count: 2, lasts: 6, left: 3 },
  { id: "lemon", count: 3, lasts: 14, left: 9 },
];
export type Usual = (typeof USUAL)[number];
/** Days until the next shop. */
export const WEEK = 7;

export function goodOf(id: string): Good {
  const good = GOODS.find((one) => one.id === id);
  if (!good) throw new Error(`No such thing in GOODS: ${id}`);
  return good;
}

/** A new line for something the app knows. */
export function make(good: Good, count: number, by: Who): Item {
  const { id, name, aisle, picture, cents } = good;
  const fixed = { key: id, good: id, name, aisle, picture };
  return { ...fixed, count, cents: cents * count, by, pays: "both", done: false };
}

/** "3 lemons" is three of them; a word alone is one. */
export function read(text: string): { count: number; name: string } {
  const found = /^(\d{1,2})\s+(.+)$/.exec(text.trim());
  if (!found?.[1] || !found[2]) return { count: 1, name: text.trim() };
  return { count: Math.max(1, Number(found[1])), name: found[2].trim() };
}

const plain = (word: string) => word.toLowerCase().replace(/(es|s)$/, "");
/** Finds the thing someone typed, one or many of it. */
export const known = (name: string) => GOODS.find((good) => plain(good.name) === plain(name));

/** Adds a line. An open line of the same thing grows instead. */
export function put(list: Item[], item: Item): Item[] {
  const same = list.find((one) => !one.done && one.name === item.name);
  if (same)
    return list.map((one) =>
      one === same ? { ...one, count: one.count + item.count, cents: one.cents + item.cents } : one,
    );
  let key = item.key;
  for (let n = 2; list.some((one) => one.key === key); n++) key = `${item.key}-${n}`;
  return [...list, { ...item, key }];
}

/** Each one's part in cents. An odd cent stays with the one who paid, so the two always make the total. */
export function split(items: Item[], paid: Who): Record<Who, number> {
  const sum = (pays: Item["pays"]) =>
    items.filter((one) => one.pays === pays).reduce((all, one) => all + one.cents, 0);
  const half = Math.floor(sum("both") / 2);
  const rest = sum("both") - half;
  return {
    nell: sum("nell") + (paid === "nell" ? rest : half),
    otto: sum("otto") + (paid === "otto" ? rest : half),
  };
}

export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
