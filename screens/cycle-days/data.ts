export type Mood = "bright" | "breezy" | "cloudy" | "stormy";
export type Flow = "None" | "Light" | "Medium" | "Heavy";
export type Sleep = "Badly" | "So-so" | "Well";

/** What you wrote down for one day. Anything may be missing. */
export type Log = { flow?: Flow; mood?: Mood; sleep?: Sleep; note?: string };

/** A finished cycle: its first day, how long it was, how many days you bled. */
export type Cycle = { first: string; days: number; bled: number };

export const FLOWS: Flow[] = ["None", "Light", "Medium", "Heavy"];
export const SLEEPS: Sleep[] = ["Badly", "So-so", "Well"];
export const MOODS: { id: Mood; word: string }[] = [
  { id: "bright", word: "Bright" },
  { id: "breezy", word: "Breezy" },
  { id: "cloudy", word: "Cloudy" },
  { id: "stormy", word: "Stormy" },
];

// Sample data: replace all of it with your own.
/** First day of the cycle you are in, and which day of it today is. */
export const FIRST = "2027-04-28";
export const TODAY = 12;

export const LOGS: Record<number, Log> = {
  1: { flow: "Medium", mood: "cloudy", sleep: "So-so" },
  2: { flow: "Heavy", mood: "stormy", sleep: "Badly", note: "Left work early. Hot water bottle." },
  3: { flow: "Medium", mood: "cloudy", sleep: "So-so" },
  4: { flow: "Light", mood: "breezy", sleep: "Well" },
  5: { flow: "Light", mood: "breezy", sleep: "Well" },
  7: { flow: "None", mood: "bright", sleep: "Well" },
  8: { flow: "None", mood: "bright", sleep: "So-so" },
  10: { flow: "None", mood: "breezy", sleep: "Well" },
  11: { flow: "None", mood: "bright", sleep: "Well", note: "Swam twenty lengths." },
  12: { flow: "None", sleep: "Well" },
};

/** Newest first. */
export const PAST: Cycle[] = [
  { first: "2027-03-31", days: 28, bled: 5 },
  { first: "2027-03-04", days: 27, bled: 4 },
  { first: "2027-02-03", days: 29, bled: 5 },
  { first: "2027-01-06", days: 28, bled: 5 },
  { first: "2026-12-07", days: 30, bled: 6 },
  { first: "2026-11-09", days: 28, bled: 5 },
];

/** The middle of the last six, rounded. Only a guess at what comes. */
export const USUAL = Math.round(PAST.reduce((sum, one) => sum + one.days, 0) / PAST.length);

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS =
  "January February March April May June July August September October November December".split(
    " ",
  );

const shift = (first: string, by: number) =>
  new Date(new Date(`${first}T00:00:00Z`).getTime() + by * 86_400_000);

/** "Sunday 9 May" for a day of the cycle that began on `first`. */
export function longDate(first: string, day: number) {
  const date = shift(first, day - 1);
  return `${WEEK[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

/** "9 May" */
export function shortDate(first: string, day: number) {
  const date = shift(first, day - 1);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export const bleeds = (log?: Log) => log?.flow !== undefined && log.flow !== "None";
