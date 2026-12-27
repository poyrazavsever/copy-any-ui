/**
 * Our own alphabet of arms. Every tower has two: the upper one picks a row of the key, the lower one
 * a place in that row. Angles are degrees clockwise from straight up; both arms hang down at rest.
 */
export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
export const ROW = 6;

const UPPER = [-90, -45, 0, 45, 90];
const LOWER = [-135, -90, -45, 45, 90, 135];

export type Arms = readonly [upper: number, lower: number];
export const REST: Arms = [180, 180];

export function armsOf(letter: string): Arms {
  const i = LETTERS.indexOf(letter);
  return i < 0 ? REST : [UPPER[Math.floor(i / ROW)], LOWER[i % ROW]];
}

/** What the towers can send: letters, and single spaces between words. */
export const clean = (text: string) =>
  text
    .toUpperCase()
    .replace(/[^A-Z ]/g, "")
    .replace(/ +/g, " ")
    .trimStart();
