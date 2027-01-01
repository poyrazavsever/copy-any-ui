export type Line = {
  number: string;
  goal: string;
  /** Minutes until the first bus, and between two buses. */
  first: number;
  every: number;
  /** The stops after yours, two minutes apart. */
  stops: string[];
};

/** Where you stand and what time it is. Take both from the phone. */
export const HERE = { stop: "Alder Street", side: "Stop C, by the chemist", hour: 14, minute: 40 };

/** Minutes from one stop to the next. */
export const GAP = 2;

export const LINES: [Line, ...Line[]] = [
  {
    number: "14",
    goal: "Harbour",
    first: 3,
    every: 10,
    stops: ["Mint Square", "Town Hall", "Lower Bridge", "Fish Market", "Harbour"],
  },
  {
    number: "7",
    goal: "Hospital",
    first: 6,
    every: 12,
    stops: ["Mint Square", "Library", "Orchard Road", "Hospital"],
  },
  {
    number: "22",
    goal: "Quarry Park",
    first: 11,
    every: 15,
    stops: ["Glassworks", "North Baths", "Allotments", "Quarry Park"],
  },
];

/** One ticket lasts 90 minutes. Three of them are the most you pay in a day. Prices in cents. */
export const TICKET = { price: 240, minutes: 90, cap: 3, code: "ALDER-7731-14" };

/** Bought so many minutes from now, and how many were bought today. */
export const BOUGHT = { at: -38, today: 2 };

export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;

/** The clock, so many minutes from the start. */
export const clock = (later: number) => {
  const all = HERE.hour * 60 + HERE.minute + later;
  return `${Math.floor(all / 60) % 24}:${String(all % 60).padStart(2, "0")}`;
};

/** The next bus of a line: which one of the day it is and how many minutes it still needs. */
export function nextBus(line: Line, passed: number) {
  const count = Math.max(0, Math.ceil((passed - line.first) / line.every));
  return { count, due: line.first + count * line.every - passed };
}

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
