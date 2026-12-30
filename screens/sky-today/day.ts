/** The forecast from 6:00 to 23:00, one temperature for each hour. Replace it with yours. */
export const FIRST = 6;
export const LAST = 23;
export const TEMPS = [9, 10, 12, 14, 16, 18, 20, 21, 22, 22, 21, 19, 16, 14, 13, 12, 11, 10];
export const RAIN = { from: 18, to: 21 };
export const SUN = { rise: 5.5, set: 18.6 };
export const MOON = { rise: 20.4, set: 28 };
/** What to say from a certain hour on. */
export const WORDS = [
  { from: 6, says: "Chilly start,\nbright by nine" },
  { from: 9, says: "Clear until six,\nthen rain" },
  { from: 17, says: "Last dry hour,\nhead home soon" },
  { from: 18, says: "Rain until nine,\nstay in" },
  { from: 21, says: "Dry again,\nand a clear night" },
];
export const START_HOUR = 13;

export const LOW = Math.min(...TEMPS);
export const HIGH = Math.max(...TEMPS);

/** The temperature at any moment, on one smooth curve through the hours. */
export function tempAt(hour: number) {
  "worklet";
  const place = Math.min(Math.max(hour - FIRST, 0), TEMPS.length - 1);
  const i = Math.min(Math.floor(place), TEMPS.length - 2);
  const t = place - i;
  const b = TEMPS[i] ?? 0;
  const c = TEMPS[i + 1] ?? b;
  const a = TEMPS[i - 1] ?? b;
  const d = TEMPS[i + 2] ?? c;
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}

/** 0 when dry, 1 in the rain, with half an hour in between. */
export function rainAt(hour: number) {
  "worklet";
  const start = Math.min(1, Math.max(0, (hour - RAIN.from + 0.45) / 0.45));
  const end = Math.min(1, Math.max(0, (RAIN.to - hour) / 0.45));
  return Math.min(start, end);
}

export function wordsAt(hour: number) {
  return [...WORDS].reverse().find((one) => hour >= one.from)?.says ?? "";
}
