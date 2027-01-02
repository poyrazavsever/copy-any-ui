import type { Way } from "./geometry";

export const TRAVEL = 950;
const DRAW = 380;
const GAP = 330;

/** When each parcel leaves, in milliseconds. The first answer overlaps the last delivery. */
export function leaves(way: Way, index: number) {
  return DRAW + index * GAP + (way === "over" ? 0 : GAP * 3 + 200);
}
