import { RACK, TODAY, WINES, type Wine } from "./data";

export function wineAt(slot: number): Wine | undefined {
  return WINES.find((wine) => wine.id === RACK[slot]);
}

export const isReady = (wine: Wine) => wine.from <= TODAY;

/** Places that still hold a bottle. */
export const placesLeft = (opened: number[]) =>
  RACK.map((_, slot) => slot).filter((slot) => !opened.includes(slot));

export const bottles = (count: number) => `${count} ${count === 1 ? "bottle" : "bottles"}`;

/** One plain sentence about the time a wine still has. */
export function timeLeft({ from, until }: Wine) {
  if (from > TODAY) return `Still too young. Leave it until ${from}.`;
  const years = until - TODAY;
  if (years < 0) return "Past its best years.";
  if (years === 0) return "In its last good year.";
  return `Ready, and good for ${years} more ${years === 1 ? "year" : "years"}.`;
}
