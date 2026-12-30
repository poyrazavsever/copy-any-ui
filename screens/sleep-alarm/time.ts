/**
 * Times are minutes. While dragging they may run below 0 or past 1440, so that `up` is always
 * later than `bed`; only `clock` brings them back into one day.
 */
export const DAY = 1440;
/** The ring is a clock face: once around is twelve hours. */
export const ROUND = 720;
export const STEP = 5;
/** A night never shorter than half an hour, and short enough that the two handles don't cross. */
export const SHORTEST = 30;
export const LONGEST = 660;

export type Night = { bed: number; up: number };
export type Grip = "bed" | "up" | "night";

export function snap(minutes: number) {
  "worklet";
  return Math.round(minutes / STEP) * STEP;
}

/** Radians, clockwise from twelve o'clock. */
export function angleOf(minutes: number) {
  "worklet";
  return (minutes / ROUND) * Math.PI * 2;
}

/** The short way from one angle to another, as minutes on the ring. */
export function turned(from: number, to: number) {
  "worklet";
  const full = Math.PI * 2;
  const way = ((((to - from + Math.PI) % full) + full) % full) - Math.PI;
  return (way / full) * ROUND;
}

/** Moves one end of the night, or all of it, and stops an end where the night would get too short or long. */
export function move(night: Night, grip: Grip, by: number): Night {
  "worklet";
  if (grip === "night") return { bed: night.bed + by, up: night.up + by };
  if (grip === "bed") {
    const bed = Math.min(night.up - SHORTEST, Math.max(night.up - LONGEST, night.bed + by));
    return { bed, up: night.up };
  }
  const up = Math.max(night.bed + SHORTEST, Math.min(night.bed + LONGEST, night.up + by));
  return { bed: night.bed, up };
}

/** 1395 becomes "23:15", and so do -45 and 2835. */
export function clock(minutes: number) {
  const inDay = ((minutes % DAY) + DAY) % DAY;
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(inDay / 60))}:${two(inDay % 60)}`;
}

/** 465 becomes "7 h 45", 480 becomes "8 h", and 30 becomes "30 min". */
export function length({ bed, up }: Night) {
  const minutes = up - bed;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${String(rest).padStart(2, "0")}` : `${hours} h`;
}
