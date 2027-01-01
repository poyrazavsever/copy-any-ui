import { colors } from "./theme";

export type Kind = "small" | "electric" | "estate" | "van";

/** How many people and bags go in. */
type Load = { people: number; bags: number };

export type Car = {
  id: Kind;
  name: string;
  facts: string;
  /** Euros for 24 hours. */
  price: number;
  load: Load;
  /** The same with a bike in the back. Nothing when a bike does not fit. */
  bike: Load | null;
  ground: string;
  paint: string;
  glass: string;
  /** Words on that ground. */
  word: string;
};

export const CARS: [Car, ...Car[]] = [
  {
    id: "small",
    name: "Small",
    facts: "Petrol, manual",
    price: 29,
    load: { people: 4, bags: 1 },
    bike: null,
    ground: colors.fresh,
    paint: colors.white,
    glass: colors.petrol,
    word: colors.ink,
  },
  {
    id: "electric",
    name: "Electric",
    facts: "Automatic, 320 km on a charge",
    price: 42,
    load: { people: 5, bags: 2 },
    bike: { people: 2, bags: 1 },
    ground: colors.petrol,
    paint: colors.fresh,
    glass: colors.glassDark,
    word: colors.white,
  },
  {
    id: "estate",
    name: "Estate",
    facts: "Hybrid, automatic",
    price: 48,
    load: { people: 5, bags: 4 },
    bike: { people: 3, bags: 2 },
    ground: colors.mist,
    paint: colors.petrol,
    glass: colors.cool,
    word: colors.ink,
  },
  {
    id: "van",
    name: "Van",
    facts: "Diesel, manual, seven seats",
    price: 69,
    load: { people: 7, bags: 3 },
    bike: { people: 5, bags: 3 },
    ground: colors.cool,
    paint: colors.teal,
    glass: colors.petrol,
    word: colors.ink,
  },
];

/** The week you can choose from, and the hours in which the desk is open. */
export const DAYS = [
  { short: "Mon", date: 7 },
  { short: "Tue", date: 8 },
  { short: "Wed", date: 9 },
  { short: "Thu", date: 10 },
  { short: "Fri", date: 11 },
  { short: "Sat", date: 12 },
  { short: "Sun", date: 13 },
];
export const MONTH = "June";
export const OPEN = 8;
export const SHUT = 20;

export type Moment = { day: number; hour: number };
export type Span = { from: Moment; to: Moment };
export const SPAN: Span = { from: { day: 3, hour: 17 }, to: { day: 6, hour: 18 } };

export const hours = ({ from, to }: Span) => (to.day - from.day) * 24 + to.hour - from.hour;
/** Every 24 hours that have begun cost one day. */
export const daysOf = (span: Span) => Math.max(1, Math.ceil(hours(span) / 24));

export const say = ({ day, hour }: Moment) =>
  `${DAYS[day]?.short} ${DAYS[day]?.date} ${MONTH}, ${hour}:00`;
export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

export type Side = "left" | "front" | "right" | "back";
export const SIDES: { id: Side; word: string }[] = [
  { id: "left", word: "Left" },
  { id: "front", word: "Front" },
  { id: "right", word: "Right" },
  { id: "back", word: "Back" },
];
/** A scratch: where it is on the drawing, from 0 to 1. Old ones were there before you. */
export type Mark = { side: Side; x: number; y: number; old?: boolean };
export const MARKS: Mark[] = [
  { side: "left", x: 0.64, y: 0.62, old: true },
  { side: "left", x: 0.13, y: 0.66 },
  { side: "back", x: 0.27, y: 0.8, old: true },
];
export const BAY = 12;
