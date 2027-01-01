import type { ImageSource } from "expo-image";

/** Everything here is sample data: put your own market in its place. Prices are cents. */
export type Unit = "kilo" | "piece" | "bunch" | "box of six";
export type Good = { id: string; name: string; picture: ImageSource; unit: Unit; price: number };
/** Where a stall stands on the square, and how far it is turned. */
type Place = { x: number; y: number; turn: 0 | 90 | 180 | -90 };
export type Stall = {
  id: string;
  name: string;
  awning: [string, string];
  place: Place;
  goods: Good[];
};

const pictures = {
  carrot: require("./pictures/carrot.webp") as ImageSource,
  tomato: require("./pictures/tomato.webp") as ImageSource,
  kale: require("./pictures/kale.webp") as ImageSource,
  lemon: require("./pictures/lemon.webp") as ImageSource,
  onion: require("./pictures/red-onion.webp") as ImageSource,
  eggs: require("./pictures/eggs.webp") as ImageSource,
  loaf: require("./pictures/loaf.webp") as ImageSource,
};
const good = (
  id: string,
  name: string,
  picture: keyof typeof pictures,
  unit: Unit,
  price: number,
): Good => ({ id, name, picture: pictures[picture], unit, price });

/** The square is 360 wide and 412 high; a stall is 100 by 76. */
export const SQUARE = { width: 360, height: 412, stall: { width: 100, height: 76 } };

/** In the order you pass them, in at the bottom and once around. */
export const STALLS: Stall[] = [
  {
    id: "long-row",
    name: "Long Row",
    awning: ["#F0722A", "#FFFFFF"],
    place: { x: 62, y: 366, turn: 180 },
    goods: [
      good("long-row-carrots", "Carrots", "carrot", "kilo", 240),
      good("long-row-onions", "Red onions", "onion", "kilo", 180),
    ],
  },
  {
    id: "green-gate",
    name: "Green Gate",
    awning: ["#2C7A48", "#FFDD2E"],
    place: { x: 46, y: 264, turn: -90 },
    goods: [good("green-gate-kale", "Kale", "kale", "bunch", 220)],
  },
  {
    id: "vine-end",
    name: "Vine End",
    awning: ["#DB3325", "#FFFFFF"],
    place: { x: 46, y: 152, turn: -90 },
    goods: [good("vine-end-tomatoes", "Tomatoes", "tomato", "kilo", 420)],
  },
  {
    id: "yellow-yard",
    name: "Yellow Yard",
    awning: ["#FFDD2E", "#3D1548"],
    place: { x: 62, y: 46, turn: 0 },
    goods: [good("yellow-yard-lemons", "Lemons", "lemon", "piece", 60)],
  },
  {
    id: "six-hens",
    name: "Six Hens",
    awning: ["#3F8FDB", "#FFFFFF"],
    place: { x: 180, y: 46, turn: 0 },
    goods: [good("six-hens-eggs", "Eggs", "eggs", "box of six", 270)],
  },
  {
    id: "stone-oven",
    name: "Stone Oven",
    awning: ["#3D1548", "#F7B4C6"],
    place: { x: 298, y: 46, turn: 0 },
    goods: [good("stone-oven-loaf", "Rye loaf", "loaf", "piece", 480)],
  },
  {
    id: "root-cellar",
    name: "Root Cellar",
    awning: ["#C42A78", "#FFFFFF"],
    place: { x: 314, y: 152, turn: 90 },
    goods: [
      good("root-cellar-onions", "Red onions", "onion", "kilo", 160),
      good("root-cellar-carrots", "Carrots", "carrot", "kilo", 220),
    ],
  },
  {
    id: "half-acre",
    name: "Half Acre",
    awning: ["#86BC4A", "#FFFFFF"],
    place: { x: 314, y: 264, turn: 90 },
    goods: [
      good("half-acre-kale", "Kale", "kale", "bunch", 200),
      good("half-acre-tomatoes", "Tomatoes", "tomato", "kilo", 390),
    ],
  },
  {
    id: "early-bird",
    name: "Early Bird",
    awning: ["#FFDD2E", "#F0722A"],
    place: { x: 298, y: 366, turn: 180 },
    goods: [
      good("early-bird-eggs", "Eggs", "eggs", "box of six", 300),
      good("early-bird-lemons", "Lemons", "lemon", "piece", 70),
    ],
  },
];

/** What you take of each good, by its id: kilos, pieces, bunches or boxes. */
export type Basket = Record<string, number>;
export const BASKET: Basket = {
  "long-row-carrots": 1,
  "vine-end-tomatoes": 0.5,
  "six-hens-eggs": 1,
  "stone-oven-loaf": 1,
};
export const PICKED = "vine-end";

/** Kilos go by the half, everything else by one. */
export const stepOf = (one: Good) => (one.unit === "kilo" ? 0.5 : 1);
export const MOST = 10;
export const cost = (one: Good, amount: number) => Math.round(one.price * amount);

/** Stalls you have to stop at, in the order of the way. */
export const stops = (basket: Basket) =>
  STALLS.map((stall) => ({
    stall,
    goods: stall.goods.filter((one) => (basket[one.id] ?? 0) > 0),
  })).filter((stop) => stop.goods.length > 0);
export const total = (basket: Basket) =>
  STALLS.flatMap((stall) => stall.goods).reduce(
    (sum, one) => sum + cost(one, basket[one.id] ?? 0),
    0,
  );

export const euro = (cents: number) => `€${(cents / 100).toFixed(2)}`;
const PLURAL: Record<Unit, string> = {
  kilo: "kg",
  piece: "pieces",
  bunch: "bunches",
  "box of six": "boxes of six",
};
export const amountOf = (one: Good, amount: number) => {
  if (one.unit === "kilo") return `${amount} kg`;
  return `${amount} ${amount === 1 ? one.unit : PLURAL[one.unit]}`;
};

/** The market is open from ten to one. */
export const TIMES = ["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00"];
export const TIME = "11:00";
