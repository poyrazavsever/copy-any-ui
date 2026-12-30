/** The day you arrive and the day you leave. Nights run from `from` up to the one before `to`. */
export type Stay = { from: number; to: number };

/**
 * The stay between the day a finger went down and the day it is on now. It stops at the first
 * taken night on the way. Null when there is no free night to start with.
 */
export function between(anchor: number, day: number, taken: number[], last: number): Stay | null {
  "worklet";
  const free = (night: number) => night >= 1 && night < last && !taken.includes(night);
  if (day < anchor) {
    let from = anchor;
    while (from > day && free(from - 1)) from--;
    return from < anchor ? { from, to: anchor } : null;
  }
  let to = anchor;
  while (to < Math.max(day, anchor + 1) && free(to)) to++;
  return to > anchor ? { from: anchor, to } : null;
}

export const nightsIn = (stay: Stay) => stay.to - stay.from;
export const nights = (count: number) => (count === 1 ? "1 night" : `${count} nights`);
