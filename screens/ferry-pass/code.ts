import type { Booking } from "./data";

export const COLUMNS = 58;
export const ROWS = 7;
const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Turns the booking into a number, so every change gives another code. */
function seedOf({ crossing, people, bikes, cars }: Booking) {
  let seed = 2166136261;
  for (const letter of `${crossing}/${people}/${bikes}/${cars}`) {
    seed = Math.imul(seed ^ letter.charCodeAt(0), 16777619) >>> 0;
  }
  return seed;
}

const next = (seed: number) => (Math.imul(seed ^ (seed >>> 15), 1597334677) + 12345) >>> 0;

/** The short name of the booking, to read out when the code can't be scanned. */
export function nameOf(booking: Booking) {
  let seed = seedOf(booking);
  let name = "";
  for (let index = 0; index < 6; index++) {
    seed = next(seed);
    name += `${index === 3 ? " " : ""}${LETTERS[(seed >>> 9) % LETTERS.length]}`;
  }
  return name;
}

/** Bars as one path, a unit per column and row. A drawing: put your real barcode here. */
export function barsOf(booking: Booking) {
  const bar = (x: number, y: number, wide: number, high: number) =>
    `M${x} ${y}h${wide}v${high}h${-wide}z`;
  // The same strong bars at both ends of every code.
  const ends = [0, 4, 6, COLUMNS - 7, COLUMNS - 5, COLUMNS - 3];
  const wides = [3, 1, 1, 1, 1, 3];
  let path = ends.map((x, index) => bar(x, 0, wides[index], ROWS)).join("");
  let seed = seedOf(booking);
  for (let row = 0; row < ROWS; row++) {
    for (let x = 8; x < COLUMNS - 8; ) {
      seed = next(seed);
      const wide = Math.min(1 + ((seed >>> 8) % 3), COLUMNS - 8 - x);
      path += bar(x, row, wide, 1);
      x += wide + 1 + ((seed >>> 14) % 2);
    }
  }
  return path;
}
