/*
 * The basket as numbers. An odd count of stakes stands in a ring, and one long weaver goes round and
 * round them, in front of one and behind the next. Because the count is odd, every round passes each
 * stake on the other side than the round below. That is all a plain weave is.
 */

export const STAKES = 23;
export const ROWS = 21;
export const RISE = 0.06;
/** Height of the finished wall, and how much of every stake stands free above it. */
export const WALL = ROWS * RISE + 0.03;
export const FREE = 0.56;
export const TAU = Math.PI * 2;
const SWING = 0.05;

/** The wall leans out a little. */
export const wide = (y: number) => 0.9 + 0.15 * Math.sin(Math.min(1.25, y / WALL) * 1.35);

/** The middle of the weaver after `a` radians of walking round. */
export function weaver(a: number): [number, number, number] {
  const y = 0.05 + (a / TAU) * RISE;
  const r = wide(y) + SWING * Math.cos((a * STAKES) / 2);
  return [Math.cos(a) * r, y, Math.sin(a) * r];
}
export const rowIsGreen = (row: number) => [4, 5, 14, 15].includes(row);

export type Rgb = [number, number, number];
export const TAN: Rgb = [0.93, 0.8, 0.57];
export const GREEN: Rgb = [0.2, 0.43, 0.27];
