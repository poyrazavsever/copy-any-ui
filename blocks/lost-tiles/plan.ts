/** The wall is always 8 by 8 and centred; the window shows the middle of it. */
export const SIZE = 8;

/** Sides a piece of the line joins at zero turns: 0 top, 1 right, 2 bottom, 3 left. */
export type Piece = "straight" | "bend" | "house";
const SIDES: Record<Piece, number[]> = { straight: [1, 3], bend: [0, 1], house: [3] };

type Step = { c: number; r: number; piece: Piece; turn: number; from: number; to: number };
type Plan = { start: { c: number; r: number }; steps: Step[] };
const step = (c: number, r: number, piece: Piece, turn: number, from: number, to = -1): Step => ({
  c,
  r,
  piece,
  turn,
  from,
  to,
});

/** Lying windows see four whole tiles next to each other, upright ones two. */
export const PLANS: { wide: Plan; tall: Plan } = {
  wide: {
    start: { c: 1, r: 3 },
    steps: [
      step(2, 3, "bend", 1, 3, 0),
      step(2, 2, "bend", 3, 2, 1),
      step(3, 2, "bend", 0, 3, 2),
      step(3, 3, "bend", 2, 0, 1),
      step(4, 3, "straight", 1, 3, 1),
      step(5, 3, "house", 0, 3),
    ],
  },
  tall: {
    start: { c: 5, r: 3 },
    steps: [
      step(4, 3, "straight", 1, 1, 3),
      step(3, 3, "bend", 3, 1, 2),
      step(3, 4, "bend", 2, 0, 1),
      step(4, 4, "bend", 0, 3, 2),
      step(4, 5, "house", 0, 0),
    ],
  },
};
export type Mode = keyof typeof PLANS;

const joins = (p: Step, turn: number) => {
  if (p.piece === "house") return true;
  const open = SIDES[p.piece].map((x) => (x + turn) % 4);
  return open.includes(p.from) && (p.to < 0 || open.includes(p.to));
};
/** How far the line gets, counted in tiles, with the turns as they are. */
export function reach(mode: Mode, turns: number[]) {
  const n = PLANS[mode].steps.findIndex((p, i) => !joins(p, turns[i] ?? p.turn));
  return n < 0 ? PLANS[mode].steps.length : n;
}
/** Quarter turns still needed for one tile. */
export function missing(mode: Mode, i: number, turn: number) {
  const p = PLANS[mode].steps[i];
  return [0, 1, 2, 3].find((n) => joins(p, turn + n)) ?? 0;
}

export const digit = (c: number, r: number) => ((c + r) % 2 ? "4" : "0");
const HOME = "HOME";
export const letter = (mode: Mode, c: number, r: number) =>
  mode === "wide" ? HOME[(c + 2 + (r % 2 ? 0 : 2)) % 4] : HOME[((c + 1) % 2) + 2 * ((r + 1) % 2)];
/** The one HOME in the middle that is red. */
export const chosen = (mode: Mode, c: number, r: number) =>
  mode === "wide" ? r === 3 && c > 1 && c < 6 : (c === 3 || c === 4) && (r === 3 || r === 4);
