export type Mode = "heat" | "cool" | "auto";

export type Part = { name: string; degrees: number; until: number };

const at = (hours: number, minutes = 0) => hours * 60 + minutes;

/** One room and its day. `until` is in minutes after midnight; the night runs until morning. */
export const ROOM = {
  name: "Living room",
  /** What the thermometer says, and the time of this sample. */
  inside: 19.5,
  now: at(18, 40),
  mode: "heat" as Mode,
  day: [
    { name: "Morning", degrees: 21, until: at(9) },
    { name: "Daytime", degrees: 18, until: at(17) },
    { name: "Evening", degrees: 22, until: at(22, 30) },
    { name: "Night", degrees: 16.5, until: at(6) },
  ] as Part[],
};

export const LOWEST = 16;
export const HIGHEST = 28;
export const STEP = 0.5;
export const DAY = 24 * 60;
/** Parts of the day change in half hours and never get shorter than two and a half hours. */
export const SLOT = 30;
export const SHORTEST = 150;

export function clampDegrees(degrees: number) {
  "worklet";
  return Math.min(HIGHEST, Math.max(LOWEST, Math.round(degrees / STEP) * STEP));
}

export const show = (degrees: number) =>
  Number.isInteger(degrees) ? `${degrees}` : degrees.toFixed(1);

export function clock(minutes: number) {
  const inDay = ((minutes % DAY) + DAY) % DAY;
  return `${Math.floor(inDay / 60)}:${String(inDay % 60).padStart(2, "0")}`;
}

/** Where each part begins, the morning first, and the same morning a day later at the end. */
export function edgesOf(day: Part[]): number[] {
  const morning = day[day.length - 1]?.until ?? 0;
  return [morning, ...day.slice(0, -1).map((part) => part.until), morning + DAY];
}

/** Moves the end of one part as far as its neighbours allow. */
export function clampEdge(edges: number[], edge: number, to: number) {
  "worklet";
  const before = (edges[edge - 1] ?? 0) + SHORTEST;
  const after = (edges[edge + 1] ?? 0) - SHORTEST;
  return Math.min(after, Math.max(before, to));
}

/** Moves the end of a part. The end of the night is where the morning begins. */
export function moveUntil(day: Part[], index: number, to: number): Part[] {
  const edges = edgesOf(day);
  const last = day.length - 1;
  let until: number;
  if (index < last) until = clampEdge(edges, index + 1, to);
  else {
    const earliest = (edges[last] ?? 0) + SHORTEST - DAY;
    const latest = (edges[1] ?? 0) - SHORTEST;
    until = Math.min(latest, Math.max(earliest, to));
  }
  return day.map((part, i) => (i === index ? { ...part, until } : part));
}

/** Which part of the day it is now. */
export function partAt(day: Part[], time: number) {
  const edges = edgesOf(day);
  const later = time < (edges[0] ?? 0) ? time + DAY : time;
  return day.findIndex((_, i) => later < (edges[i + 1] ?? 0));
}

/** What the heating is doing, in two words. */
export function doing(mode: Mode, target: number, inside: number) {
  if (target > inside) return mode === "cool" ? "cool enough" : "warming up";
  if (target < inside) return mode === "heat" ? "warm enough" : "cooling down";
  return "just right";
}
