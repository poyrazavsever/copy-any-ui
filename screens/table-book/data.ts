import type { ImageSource } from "expo-image";

export type Dish = { name: string; price: number; picture?: ImageSource };

export type Place = {
  id: string;
  name: string;
  /** What they cook, and how long you walk. */
  kind: string;
  walk: number;
  times: string[];
  hours: string;
  street: string;
  picture: ImageSource;
  /** A plate is shown whole, a room fills the width. */
  plate?: boolean;
  dishes: Dish[];
};

const lounge = require("./pictures/lounge.webp");
const bar = require("./pictures/bar.webp");
const salmon = require("./pictures/salmon.webp");
const clams = require("./pictures/clams.webp");
const saffron = require("./pictures/saffron.webp");

export const PLACES: Place[] = [
  {
    id: "lowlight",
    name: "Lowlight",
    kind: "Open fire",
    walk: 6,
    times: ["18:30", "20:00", "21:15"],
    hours: "Kitchen open 18:00 to 22:30",
    street: "4 Tanner Row",
    picture: lounge,
    dishes: [
      { name: "Salmon, broccoli and almonds", price: 24, picture: salmon },
      { name: "Clams with wide pasta", price: 21, picture: clams },
      { name: "Carrot, tomato and beetroot", price: 14, picture: saffron },
    ],
  },
  {
    id: "anchor",
    name: "Little Anchor",
    kind: "Seafood",
    walk: 9,
    times: ["19:00", "19:45", "21:30"],
    hours: "Kitchen open 17:30 to 22:00",
    street: "31 Quay Lane",
    picture: clams,
    plate: true,
    dishes: [
      { name: "Clams with wide pasta", price: 19 },
      { name: "Grilled mackerel, lemon", price: 17 },
      { name: "Fish soup, garlic toast", price: 13 },
    ],
  },
  {
    id: "hall",
    name: "Hall and Garden",
    kind: "Long dinners",
    walk: 14,
    times: ["18:15", "20:30"],
    hours: "Kitchen open 18:00 to 23:00",
    street: "2 Orchard Square",
    picture: bar,
    dishes: [
      { name: "Roast chicken for two", price: 38 },
      { name: "Potatoes, brown butter", price: 9 },
      { name: "Pear tart", price: 8 },
    ],
  },
  {
    id: "marigold",
    name: "Marigold",
    kind: "Vegetables",
    walk: 17,
    times: ["18:45", "19:30", "20:45"],
    hours: "Kitchen open 18:00 to 21:30",
    street: "17 Mill Street",
    picture: saffron,
    plate: true,
    dishes: [
      { name: "Carrot, tomato and beetroot", price: 15 },
      { name: "Leek pie, mustard", price: 16 },
      { name: "Plum sorbet", price: 7 },
    ],
  },
];

export type Table = {
  id: number;
  /** Middle of the table, on a room of 340 by 320. */
  x: number;
  y: number;
  width: number;
  height: number;
  round?: boolean;
  seats: 2 | 4 | 6;
  where: string;
  taken?: boolean;
};

export const ROOM = { width: 340, height: 320 };
export const TABLES: Table[] = [
  { id: 1, x: 62, y: 70, width: 50, height: 50, round: true, seats: 2, where: "by the window" },
  { id: 2, x: 170, y: 70, width: 50, height: 50, round: true, seats: 2, where: "by the window" },
  {
    id: 3,
    x: 278,
    y: 70,
    width: 50,
    height: 50,
    round: true,
    seats: 2,
    where: "by the window",
    taken: true,
  },
  { id: 4, x: 94, y: 160, width: 58, height: 58, seats: 4, where: "in the middle" },
  {
    id: 5,
    x: 246,
    y: 160,
    width: 58,
    height: 58,
    seats: 4,
    where: "in the middle",
    taken: true,
  },
  { id: 6, x: 110, y: 262, width: 128, height: 48, seats: 6, where: "by the wall" },
  { id: 7, x: 262, y: 262, width: 50, height: 48, seats: 2, where: "by the wall" },
];

export const MOST = 6;

/** Nobody sits at a table with more than two empty chairs. */
export const fits = (table: Table, people: number) =>
  !table.taken && people <= table.seats && people > table.seats - 3;

/** The table you have if it still fits, or the first one that does. */
export const tableFor = (people: number, now: number) => {
  const same = TABLES.find((table) => table.id === now && fits(table, people));
  return (same ?? TABLES.find((table) => fits(table, people)))?.id ?? now;
};

export const peopleWords = (count: number) => `${count} ${count === 1 ? "person" : "people"}`;
