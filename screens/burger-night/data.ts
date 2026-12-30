import type { ImageSource } from "expo-image";

/** All money is in cents, so sums never drift. */
export const PRICES = { base: 500, patty: 400, tomato: 60, onion: 40 };
export const DELIVERY = 250;
export const DOOR = { street: "14 Mill Lane", wait: "35 min", at: "22:35" };
export const MOST_PATTIES = 3;

/** What goes into the burger you build yourself. */
export type Build = { patties: number; tomato: boolean; onion: boolean };

export type Item = {
  id: string;
  name: string;
  note: string;
  cents: number;
  picture: ImageSource;
  /** Two of these stand side by side. */
  half?: boolean;
};

export const OWN: Item = {
  id: "own",
  name: "Build your own",
  note: "Bun, lettuce, and what you like",
  cents: PRICES.base + PRICES.patty,
  picture: require("./pictures/house.webp"),
};

export const ITEMS: Item[] = [
  {
    id: "bacon",
    name: "Bacon double",
    note: "Two patties, cheese, pickles",
    cents: 1350,
    picture: require("./pictures/bacon.webp"),
  },
  {
    id: "fries",
    name: "Fries",
    note: "With tomato dip",
    cents: 450,
    picture: require("./pictures/basket.webp"),
    half: true,
  },
  {
    id: "shake",
    name: "Shake",
    note: "Cocoa, whipped cream",
    cents: 620,
    picture: require("./pictures/shake.webp"),
    half: true,
  },
];

/** A row in the basket. Only your own burger has a build. */
export type Line = { id: string; count: number; build?: Build };

/** The sample order: replace with what your basket holds. */
export const BUILD: Build = { patties: 1, tomato: true, onion: true };
export const BASKET: Line[] = [
  { id: "own", count: 1, build: BUILD },
  { id: "fries", count: 1 },
];

export const buildPrice = ({ patties, tomato, onion }: Build) =>
  PRICES.base + patties * PRICES.patty + (tomato ? PRICES.tomato : 0) + (onion ? PRICES.onion : 0);

const PATTIES = ["", "One patty", "Two patties", "Three patties"];
export const buildWords = ({ patties, tomato, onion }: Build) =>
  [PATTIES[patties], tomato && "tomato", onion && "onion"].filter(Boolean).join(", ");

export const itemOf = (id: string) => ITEMS.find((item) => item.id === id) ?? OWN;
export const linePrice = (line: Line) =>
  (line.build ? buildPrice(line.build) : itemOf(line.id).cents) * line.count;
export const foodPrice = (lines: Line[]) => lines.reduce((sum, line) => sum + linePrice(line), 0);
export const countAll = (lines: Line[]) => lines.reduce((sum, line) => sum + line.count, 0);

/** Same thing, made the same way, is one row. */
export const sameLine = (a: Line, b: Line) =>
  a.id === b.id && (!a.build || !b.build || buildWords(a.build) === buildWords(b.build));

/** 1350 becomes €13.50 */
export const money = (cents: number) => `€${(cents / 100).toFixed(2)}`;
