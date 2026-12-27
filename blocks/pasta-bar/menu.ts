import type { ShapeId } from "./shapes";

/** Everything the page says about food and money. Prices are in pence. */

export const pounds = (pence: number) =>
  pence % 100 ? `£${(pence / 100).toFixed(2)}` : `£${pence / 100}`;

export const shapeNames: Record<ShapeId, string> = {
  rigatoni: "Rigatoni",
  fusilli: "Fusilli",
  radiatori: "Radiatori",
  bucatini: "Bucatini",
  orecchiette: "Orecchiette",
};

export type SauceId = "ragu" | "pesto" | "mushroom" | "amatriciana" | "greens";

export const sauces: Record<
  SauceId,
  { name: string; line: string; price: number; best: ShapeId; ramp: string[] }
> = {
  ragu: {
    name: "Beef ragù",
    line: "beef ragù, four hours on the stove",
    price: 1300,
    best: "rigatoni",
    ramp: ["#35100a", "#8a2c16", "#bd5230", "#f0b795"],
  },
  pesto: {
    name: "Basil pesto",
    line: "basil pesto, pounded this morning",
    price: 1100,
    best: "fusilli",
    ramp: ["#1b3109", "#4c7a1e", "#84ac3a", "#dbeaa8"],
  },
  mushroom: {
    name: "Mushroom cream",
    line: "mushrooms, cream and thyme",
    price: 1200,
    best: "radiatori",
    ramp: ["#5c4430", "#c2a584", "#ead9bf", "#fffaf0"],
  },
  amatriciana: {
    name: "Amatriciana",
    line: "amatriciana with cured pork cheek",
    price: 1250,
    best: "bucatini",
    ramp: ["#560b06", "#c22a15", "#e95934", "#ffc6ab"],
  },
  greens: {
    name: "Turnip tops",
    line: "turnip tops, garlic and anchovy",
    price: 1150,
    best: "orecchiette",
    ramp: ["#102c18", "#2f6636", "#609752", "#cfe6b5"],
  },
};
export const sauceIds = Object.keys(sauces) as SauceId[];

export type ToppingId = "burrata" | "pecorino" | "crumbs" | "chilli";
export const toppings: Record<ToppingId, { name: string; price: number }> = {
  burrata: { name: "Burrata", price: 350 },
  pecorino: { name: "Pecorino", price: 100 },
  crumbs: { name: "Fried crumbs", price: 100 },
  chilli: { name: "Chilli", price: 0 },
};
export const toppingIds = Object.keys(toppings) as ToppingId[];

export type SizeId = "small" | "bowl" | "hungry";
export const sizes: Record<SizeId, { name: string; grams: number; price: number }> = {
  small: { name: "Small", grams: 80, price: -250 },
  bowl: { name: "Bowl", grams: 110, price: 0 },
  hungry: { name: "Hungry", grams: 160, price: 300 },
};
export const sizeIds = Object.keys(sizes) as SizeId[];

export type Bowl = { shape: ShapeId; sauce: SauceId; tops: ToppingId[]; size: SizeId };

export const priceOf = (b: Bowl) =>
  sauces[b.sauce].price + sizes[b.size].price + b.tops.reduce((s, t) => s + toppings[t].price, 0);

/** Which sauce holds best to which shape, and why. */
export const matches: { shape: ShapeId; sauce: SauceId; why: string; src: string }[] = [
  {
    shape: "rigatoni",
    sauce: "ragu",
    why: "Ridges hold the sauce outside. The tube catches the meat.",
    src: "/blocks/pasta-bar/rigatoni.webp",
  },
  {
    shape: "fusilli",
    sauce: "pesto",
    why: "Pesto packs into the thread of the screw and stays there.",
    src: "/blocks/pasta-bar/fusilli.webp",
  },
  {
    shape: "radiatori",
    sauce: "mushroom",
    why: "All those fins give a thick sauce more surface to sit on.",
    src: "/blocks/pasta-bar/radiatori.webp",
  },
  {
    shape: "bucatini",
    sauce: "amatriciana",
    why: "A hole runs down the middle, so loose tomato goes in as well as round.",
    src: "/blocks/pasta-bar/bucatini.webp",
  },
  {
    shape: "orecchiette",
    sauce: "greens",
    why: "Little cups that scoop up greens, garlic and the oil.",
    src: "/blocks/pasta-bar/orecchiette.webp",
  },
];

/** Minutes in the pot for fresh dough, in seconds. */
export const timers: { shape: ShapeId; seconds: number }[] = [
  { shape: "rigatoni", seconds: 300 },
  { shape: "fusilli", seconds: 270 },
  { shape: "bucatini", seconds: 330 },
  { shape: "orecchiette", seconds: 360 },
];

export type Diet = "meat" | "dairy";
export const small: { name: string; price: number; has: Diet[] }[] = [
  { name: "Tomatoes on toast", price: 500, has: [] },
  { name: "White beans and sage", price: 600, has: [] },
  { name: "Fennel, orange, olives", price: 600, has: [] },
];
export const sweet: { name: string; price: number; has: Diet[] }[] = [
  { name: "Lemon ice", price: 400, has: [] },
  { name: "Semolina cake", price: 550, has: ["dairy"] },
];
/** What is in a sauce that somebody may not want. Anchovy counts with the meat. */
export const contains: Record<SauceId, Diet[]> = {
  ragu: ["meat"],
  pesto: ["dairy"],
  mushroom: ["dairy"],
  amatriciana: ["meat", "dairy"],
  greens: ["meat"],
};

/** Opening hours: from and to, on a 24 hour clock. */
export const week: { day: string; open: [number, number][] }[] = [
  { day: "Monday", open: [] },
  {
    day: "Tuesday",
    open: [
      [12, 15],
      [18, 22.5],
    ],
  },
  {
    day: "Wednesday",
    open: [
      [12, 15],
      [18, 22.5],
    ],
  },
  {
    day: "Thursday",
    open: [
      [12, 15],
      [18, 22.5],
    ],
  },
  { day: "Friday", open: [[12, 23]] },
  { day: "Saturday", open: [[12, 23]] },
  { day: "Sunday", open: [[12, 16]] },
];

export const clock = (h: number) =>
  `${Math.floor(h)}.${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;

/** The next days that can be booked. Sittings fit the hours above. */
export const days = [
  { id: 2, name: "Tuesday", short: "Tue" },
  { id: 3, name: "Wednesday", short: "Wed" },
  { id: 4, name: "Thursday", short: "Thu" },
  { id: 5, name: "Friday", short: "Fri" },
  { id: 6, name: "Saturday", short: "Sat" },
  { id: 7, name: "Sunday", short: "Sun" },
];
export const STAY = 1.5;
export const sittings = [12, 13.5, 16, 18, 19.5, 21];
export const sittingsOn = (day: string) => {
  const open = week.find((d) => d.day === day)?.open ?? [];
  return sittings.filter((t) => open.some(([a, b]) => t >= a && t + STAY <= b));
};

export const STOOLS = 14;
/** Stools that are gone already; always the same for a day and an hour. */
export const taken = (day: number, hour: number) => {
  const busy = (day === 5 || day === 6 ? 0.5 : 0.22) + (hour === 19.5 ? 0.2 : 0);
  return Array.from({ length: STOOLS }, (_, i) => i).filter(
    (i) => ((Math.floor(i / 2) + 1) * 0.618 + day * 0.37 + hour * 0.713) % 1 < busy,
  );
};
