import { colors } from "./theme";

export type PieceId = "shirt" | "sheet" | "trousers";
export type Counts = Record<PieceId, number>;

export type Piece = {
  id: PieceId;
  name: string;
  /** In cents, washed and ironed. */
  price: number;
  /** In grams, to know when the bag is full. */
  weight: number;
  color: string;
};

/** From the top of the bag to the bottom. */
export const PIECES: Piece[] = [
  { id: "shirt", name: "Shirts", price: 240, weight: 250, color: colors.pink },
  { id: "sheet", name: "Sheets", price: 360, weight: 900, color: colors.sky },
  { id: "trousers", name: "Trousers", price: 420, weight: 600, color: colors.denimSoft },
];

/** What is already in the bag when the app opens. */
export const FIRST: Counts = { shirt: 5, sheet: 2, trousers: 3 };

/** In grams. */
export const BAG = 8000;

export const WEEK = [
  { name: "Monday", date: 8 },
  { name: "Tuesday", date: 9 },
  { name: "Wednesday", date: 10 },
  { name: "Thursday", date: 11 },
  { name: "Friday", date: 12 },
  { name: "Saturday", date: 13 },
  { name: "Sunday", date: 14 },
];

/** Washing takes at least this many days. */
export const SHORTEST = 2;

export const HOURS = ["8 to 10", "12 to 14", "18 to 20"];

/** Days are places in the week, hours are places in the list. */
export type Times = { out: number; back: number; outHour: number; backHour: number };
export const FIRST_TIMES: Times = { out: 1, back: 4, outHour: 2, backHour: 2 };

export const ADDRESS = "Linden Court 8";

export const sum = (counts: Counts, of: "price" | "weight") =>
  PIECES.reduce((all, piece) => all + piece[of] * counts[piece.id], 0);

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;
export const dayName = (day: number) => WEEK[day]?.name ?? "";
