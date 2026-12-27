/*
 * A simple rim. Every spoke pulls it towards its own side of the hub, most where the spoke meets the rim
 * and a little next door. Turns are quarter turns of the nipple away from a true wheel. Right is positive.
 */

export const SPOKES = 32;
/** Millimetres either way that count as true. */
export const LIMIT = 0.2;
const PULL = 0.16;
const REACH = 1.5;
const MOST = 12;

export type Turns = number[];

export const sideOf = (i: number) => (i % 2 === 0 ? 1 : -1);

const bent = (list: Record<number, number>): Turns =>
  Array.from({ length: SPOKES }, (_, i) => list[i] ?? 0);

/** Three wheels off three bikes: a kerb, a pothole, a bad pack in a van. */
export const wheels: { story: string; turns: Turns }[] = [
  { story: "This one met a kerb.", turns: bent({ 2: -6, 13: -5, 24: -6 }) },
  { story: "This one found a pothole.", turns: bent({ 5: -6, 6: 3, 17: -5, 28: -7 }) },
  { story: "This one lay under a sofa in a van.", turns: bent({ 1: -5, 9: -6, 20: -7, 21: 3 }) },
];

/** How far the rim leans at a place, counted in spokes round the wheel. */
export function lean(turns: Turns, place: number) {
  let sum = 0;
  for (let i = 0; i < SPOKES; i++) {
    if (!turns[i]) continue;
    let gap = Math.abs(place - i) % SPOKES;
    if (gap > SPOKES / 2) gap = SPOKES - gap;
    if (gap < 5) sum += turns[i] * sideOf(i) * PULL * Math.exp(-((gap / REACH) ** 2));
  }
  return sum;
}

/** The worst lean anywhere on the rim. */
export function worst(turns: Turns) {
  let most = 0;
  for (let p = 0; p < SPOKES; p += 0.25) most = Math.max(most, Math.abs(lean(turns, p)));
  return most;
}

export const turned = (turns: Turns, spoke: number, by: number): Turns =>
  turns.map((t, i) => (i === spoke ? Math.min(MOST, Math.max(-MOST, t + by)) : t));

/** What a mechanic would say about the spoke under the gauge. */
export function advice(turns: Turns, spoke: number) {
  const here = lean(turns, spoke);
  if (Math.abs(here) <= LIMIT) return "straight" as const;
  return Math.sign(here) === sideOf(spoke) ? ("loosen" as const) : ("tighten" as const);
}
