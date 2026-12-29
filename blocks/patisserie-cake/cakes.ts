/** Sizes, prices, allergens and baking days. Everything the page says comes from here. */

export type Cm = 15 | 20 | 25 | 30;
export type FillingId = "raspberry" | "plum" | "pistachio" | "walnut";
export type IcingId = "raspberry" | "cream" | "blush" | "lemon" | "plum";
export type EdgeId = "smooth" | "shells" | "drip" | "berries";

export type Cake = {
  people: number;
  filling: FillingId;
  icing: IcingId;
  edge: EdgeId;
  words: string;
};

export const FEWEST = 6;
export const MOST = 115;
export const WORDS_MAX = 20;

export const TIERS: Record<Cm, { price: number; feeds: number }> = {
  15: { price: 48, feeds: 10 },
  20: { price: 72, feeds: 20 },
  25: { price: 104, feeds: 35 },
  30: { price: 142, feeds: 50 },
};

/** Smallest stack that feeds everybody, widest tier first. */
const STACKS: Cm[][] = [
  [15],
  [20],
  [20, 15],
  [25, 15],
  [25, 20, 15],
  [30, 20, 15],
  [30, 25, 20, 15],
];

export const feeds = (stack: Cm[]) => stack.reduce((sum, cm) => sum + TIERS[cm].feeds, 0);

export const stackFor = (people: number): Cm[] =>
  STACKS.find((stack) => feeds(stack) >= people) ?? STACKS[STACKS.length - 1];

export const FILLINGS: Record<
  FillingId,
  { name: string; extra: number; contains: string[]; sponge: string; cream: string; jam: string }
> = {
  raspberry: {
    name: "Raspberry and vanilla",
    extra: 0,
    contains: [],
    sponge: "#f3d58c",
    cream: "#fff6e4",
    jam: "#b8174a",
  },
  plum: {
    name: "Chocolate and plum",
    extra: 0,
    contains: ["soya"],
    sponge: "#6b3a2c",
    cream: "#f2d9c4",
    jam: "#6a1440",
  },
  pistachio: {
    name: "Pistachio and lemon",
    extra: 8,
    contains: ["nuts (pistachio)"],
    sponge: "#a9bd62",
    cream: "#fff6e4",
    jam: "#f0b91f",
  },
  walnut: {
    name: "Coffee and walnut",
    extra: 4,
    contains: ["nuts (walnut)"],
    sponge: "#bf8a55",
    cream: "#f6e2c3",
    jam: "#7a4a2a",
  },
};

export const ICINGS: Record<IcingId, { name: string; color: string; trim: string }> = {
  raspberry: { name: "Raspberry", color: "#cf2f63", trim: "#fff3e2" },
  cream: { name: "Cream", color: "#fdf2df", trim: "#e98aa2" },
  blush: { name: "Blush", color: "#f2a9b8", trim: "#fff3e2" },
  lemon: { name: "Lemon", color: "#f6cf55", trim: "#fff3e2" },
  plum: { name: "Plum", color: "#6d2447", trim: "#f2a9b8" },
};

export const EDGES: Record<EdgeId, { name: string; extra: number; contains: string[] }> = {
  smooth: { name: "Smooth", extra: 0, contains: [] },
  shells: { name: "Piped pearls", extra: 6, contains: [] },
  drip: { name: "Chocolate drip", extra: 5, contains: ["soya"] },
  berries: { name: "Raspberries", extra: 9, contains: [] },
};

export function priceOf(cake: Cake) {
  const stack = stackFor(cake.people);
  const each = FILLINGS[cake.filling].extra + EDGES[cake.edge].extra;
  return stack.reduce((sum, cm) => sum + TIERS[cm].price + each, 0);
}

export function allergensOf(cake: Cake) {
  const plaque = cake.words.trim() ? ["soya"] : [];
  const more = [...FILLINGS[cake.filling].contains, ...EDGES[cake.edge].contains, ...plaque];
  return ["wheat", "egg", "milk", ...new Set(more)];
}

/** Curd and fresh fruit want the fridge, everything else a cool room. */
export const needsFridge = (cake: Cake) => cake.filling === "pistachio" || cake.edge === "berries";

export const pounds = (n: number) => `£${Number.isInteger(n) ? n : n.toFixed(2)}`;

const WORDS = ["no", "one", "two", "three", "four"];
export const tiersInWords = (n: number) => `${WORDS[n]} ${n === 1 ? "tier" : "tiers"}`;

export const listed = (items: (string | number)[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;

/* ---------- delivery ---------- */

export const PLACES = [
  { name: "Brindlecombe", miles: 0 },
  { name: "Aldermoor", miles: 5 },
  { name: "Pike Hatch", miles: 9 },
  { name: "Little Orrin", miles: 14 },
  { name: "Vennford", miles: 21 },
  { name: "Stour Keld", miles: 29 },
];

export const BANDS = [
  { upTo: 0, label: "Collect from Sieve Yard", fee: 0 },
  { upTo: 5, label: "Up to 5 miles", fee: 10 },
  { upTo: 15, label: "5 to 15 miles", fee: 22 },
  { upTo: 30, label: "15 to 30 miles", fee: 42 },
];

export const SETUP = 30;
export const bandFor = (miles: number) => BANDS.findIndex((band) => miles <= band.upTo);
/** Three and four tiers travel in boxes and are stacked at the venue. */
export const setupFor = (cake: Cake, miles: number) =>
  miles > 0 && stackFor(cake.people).length > 2 ? SETUP : 0;

/* ---------- baking days, Tuesday to Saturday ---------- */

const NOTICE = [0, 4, 6, 9, 14];
export const noticeFor = (cake: Cake) => NOTICE[stackFor(cake.people).length];

const HOLIDAYS = ["11-25", "11-26", "0-1"];
export const isOpen = (d: Date) =>
  d.getDay() >= 2 && !HOLIDAYS.includes(`${d.getMonth()}-${d.getDate()}`);

export const addDays = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);

/** The nth baking day after (or, below zero, before) a date. */
export function addOpen(from: Date, n: number) {
  let day = from;
  for (let left = Math.abs(n); left > 0; ) {
    day = addDays(day, Math.sign(n));
    if (isOpen(day)) left--;
  }
  return day;
}

export const mondayOf = (d: Date) => addDays(d, -((d.getDay() + 6) % 7));

export type Plan = Record<"order" | "change" | "bake" | "ice" | "yours", Date>;

export function planFor(ready: Date, notice: number): Plan {
  return {
    order: addDays(addOpen(ready, 1 - notice), -1),
    change: addOpen(ready, -3),
    bake: addOpen(ready, -2),
    ice: addOpen(ready, -1),
    yours: ready,
  };
}

const long = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const short = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
});
export const longDate = (d: Date) => long.format(d).replace(",", "");
export const shortDate = (d: Date) => short.format(d).replace(",", "");

/* ---------- six we made before ---------- */

export const MADE: { title: string; note: string; cake: Cake }[] = [
  {
    title: "Juno turns one",
    note: "Lemon icing, left plain",
    cake: { people: 10, filling: "raspberry", icing: "lemon", edge: "smooth", words: "One!" },
  },
  {
    title: "Ines and Tom",
    note: "Cream, with raspberries",
    cake: {
      people: 65,
      filling: "raspberry",
      icing: "cream",
      edge: "berries",
      words: "Ines & Tom",
    },
  },
  {
    title: "Forty, at last",
    note: "Raspberry, chocolate drip",
    cake: { people: 30, filling: "plum", icing: "raspberry", edge: "drip", words: "Forty" },
  },
  {
    title: "The Okafor wedding",
    note: "Blush, pearls on every tier",
    cake: { people: 115, filling: "pistachio", icing: "blush", edge: "shells", words: "" },
  },
  {
    title: "Last day at school",
    note: "Cream, chocolate drip",
    cake: { people: 20, filling: "walnut", icing: "cream", edge: "drip", words: "Bye, 6B" },
  },
  {
    title: "Grandad is eighty",
    note: "Lemon icing, pearls",
    cake: { people: 45, filling: "walnut", icing: "lemon", edge: "shells", words: "80" },
  },
];
