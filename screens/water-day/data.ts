export type VesselId = "glass" | "mug" | "bottle";

export type Drink = { id: VesselId; name: string; ml: number };

export type Day = { name: string; ml: number };

export type Time = { id: string; minutes: number };

// Sample data: replace all of it with your own.
export const DRINKS: Drink[] = [
  { id: "glass", name: "Glass", ml: 250 },
  { id: "mug", name: "Mug", ml: 300 },
  { id: "bottle", name: "Bottle", ml: 500 },
];

export const TODAY = "Thursday";
/** What the day starts with on this screen, and the goal you chose, in millilitres. */
export const DRUNK = 1150;
export const GOAL = 2000;

/** The six days before today. */
export const BEFORE: Day[] = [
  { name: "Friday", ml: 1600 },
  { name: "Saturday", ml: 900 },
  { name: "Sunday", ml: 1350 },
  { name: "Monday", ml: 2050 },
  { name: "Tuesday", ml: 1750 },
  { name: "Wednesday", ml: 2200 },
];

/** Minutes after midnight. */
export const TIMES: Time[] = [
  { id: "a", minutes: 8 * 60 + 30 },
  { id: "b", minutes: 11 * 60 },
  { id: "c", minutes: 14 * 60 + 15 },
  { id: "d", minutes: 18 * 60 },
];

/** 1150 becomes "1.15", 2000 becomes "2.0". */
export function litres(ml: number) {
  const text = (ml / 1000).toFixed(2);
  return text.endsWith("0") ? text.slice(0, -1) : text;
}

export function clock(minutes: number) {
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}:${rest < 10 ? "0" : ""}${rest}`;
}
