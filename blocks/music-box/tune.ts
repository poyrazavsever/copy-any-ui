/*
 * A tune is sixteen steps, and every step is fifteen bits: bit 0 is the lowest tooth of the comb.
 * The comb is tuned like most small music boxes, two octaves of C major.
 */

export const STEPS = 16;
export const NOTES = 15;
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export type Tune = number[];
export const letter = (note: number) => LETTERS[note % 7];
export const noteName = (note: number) => `${LETTERS[note % 7]}${5 + Math.floor(note / 7)}`;
/** C5 is 523.25 Hz. Turning faster never changes this. */
export const pitch = (note: number) =>
  523.251 * 2 ** (Math.floor(note / 7) + SEMITONES[note % 7] / 12);

export const has = (tune: Tune, step: number, note: number) => ((tune[step] >> note) & 1) === 1;
export const put = (tune: Tune, step: number, note: number, on: boolean): Tune =>
  tune.map((row, i) => (i === step ? (on ? row | (1 << note) : row & ~(1 << note)) : row));
export const count = (tune: Tune) =>
  tune.reduce((sum, row) => sum + row.toString(2).replaceAll("0", "").length, 0);
export const same = (a: Tune, b: Tune) => a.every((row, i) => row === b[i]);
export const EMPTY: Tune = Array<number>(STEPS).fill(0);

/** Two lines of tooth numbers, a dot is a rest. */
function lay(melody: string, bass: string): Tune {
  const read = (line: string) => line.trim().split(/\s+/);
  const [m, b] = [read(melody), read(bass)];
  return m.map((_, i) =>
    [m[i], b[i]].reduce((row, note) => (note === "." ? row : row | (1 << Number(note))), 0),
  );
}

/** Traditional melodies, long out of copyright. The bass lines are ours. */
export const TUNES: { name: string; tune: Tune }[] = [
  {
    name: "Ah, vous dirai-je, maman",
    tune: lay("7 7 11 11 12 12 11 . 10 10 9 9 8 8 7 .", "0 . 4 . 3 . 2 . 3 . 0 . 4 . 0 ."),
  },
  {
    name: "Frère Jacques",
    tune: lay("7 8 9 7 7 8 9 7 9 10 11 . 9 10 11 .", "0 . 4 . 0 . 4 . 0 . 4 . 0 . 4 ."),
  },
  {
    name: "Au clair de la lune",
    tune: lay("7 7 7 8 9 . 8 . 7 9 8 8 7 . . .", "0 . 2 . 0 . 4 . 0 . 4 . 0 2 4 ."),
  },
  {
    name: "Hänschen klein",
    tune: lay("11 9 9 . 10 8 8 . 7 8 9 10 11 11 11 .", "0 . 4 . 4 . 6 . 0 . 2 . 4 . 0 ."),
  },
];

const DIGITS = "0123456789abcdefghijkmnpqrstuvwx";

/** Three characters for every step, so a whole tune is a word of forty-eight. */
export const write = (tune: Tune) =>
  tune.map((row) => DIGITS[row >> 10] + DIGITS[(row >> 5) & 31] + DIGITS[row & 31]).join("");

export function read(text: string): Tune | null {
  const word = /tune=([0-9a-z]{48})(?![0-9a-z])/.exec(text)?.[1];
  if (!word) return null;
  const digits = [...word].map((c) => DIGITS.indexOf(c));
  if (digits.includes(-1)) return null;
  return EMPTY.map((_, i) => (digits[i * 3] << 10) | (digits[i * 3 + 1] << 5) | digits[i * 3 + 2]);
}
