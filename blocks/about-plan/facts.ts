/** The facts, and where they lie on the plan for each width of the grid. */
export type Cols = 12 | 8 | 4;
export type Spot = { x: number; y: number };
export type Fact = {
  id: string;
  w: number;
  h: number;
  big: string;
  unit?: string;
  text: string;
  look?: "cream" | "span";
  at: Record<Cols, Spot>;
};
export type Layout = Record<string, Spot>;

export const rows: Record<Cols, number> = { 12: 6, 8: 8, 4: 13 };

export const facts: Fact[] = [
  {
    id: "year",
    w: 2,
    h: 2,
    big: "2009",
    text: "Hanne and Olu rent a room over a chandlery",
    at: { 12: { x: 0, y: 0 }, 8: { x: 0, y: 0 }, 4: { x: 0, y: 0 } },
  },
  {
    id: "no",
    w: 3,
    h: 3,
    big: "12",
    text: "times we told a client that they did not need a bridge",
    look: "cream",
    at: { 12: { x: 3, y: 1 }, 8: { x: 2, y: 1 }, 4: { x: 0, y: 4 } },
  },
  {
    id: "built",
    w: 2,
    h: 2,
    big: "41",
    text: "bridges built, three of them for cows",
    at: { 12: { x: 7, y: 0 }, 8: { x: 5, y: 0 }, 4: { x: 2, y: 1 } },
  },
  {
    id: "back",
    w: 2,
    h: 2,
    big: "1",
    text: "swayed too much. We went back and fixed it",
    at: { 12: { x: 1, y: 4 }, 8: { x: 0, y: 5 }, 4: { x: 0, y: 8 } },
  },
  {
    id: "team",
    w: 2,
    h: 2,
    big: "7",
    text: "people, and one of them is still a student",
    at: { 12: { x: 10, y: 1 }, 8: { x: 6, y: 2 }, 4: { x: 2, y: 7 } },
  },
  {
    id: "span",
    w: 4,
    h: 2,
    big: "58",
    unit: "m",
    text: "is our longest, over the river at Low Weir",
    look: "span",
    at: { 12: { x: 7, y: 3 }, 8: { x: 3, y: 5 }, 4: { x: 0, y: 11 } },
  },
];

type Box = Spot & { w: number; h: number };
const meet = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

export const home = (cols: Cols): Layout =>
  Object.fromEntries(facts.map((f) => [f.id, f.at[cols]]));

/** Puts one panel at a spot; the ones in its way move to the nearest free place. */
export function place(from: Layout, id: string, to: Spot, cols: Cols): Layout | null {
  const box = (f: Fact, p: Spot): Box => ({ ...p, w: f.w, h: f.h });
  const me = facts.find((f) => f.id === id);
  if (!me) return null;
  const mine = box(me, to);
  const others = facts.filter((f) => f !== me);
  const out: Layout = { ...from, [id]: to };
  const lying = [mine, ...others.map((f) => box(f, from[f.id])).filter((b) => !meet(b, mine))];
  // The widest ones choose first, they have the fewest places to go.
  const moving = others
    .filter((f) => meet(box(f, from[f.id]), mine))
    .sort((a, b) => b.w * b.h - a.w * a.h);
  for (const f of moving) {
    const was = from[f.id];
    let best: Box | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (let y = 0; y <= rows[cols] - f.h; y++)
      for (let x = 0; x <= cols - f.w; x++) {
        const far = Math.hypot(x - was.x, y - was.y);
        const there = box(f, { x, y });
        if (far < least && !lying.some((b) => meet(b, there))) {
          least = far;
          best = there;
        }
      }
    if (!best) return null;
    out[f.id] = { x: best.x, y: best.y };
    lying.push(best);
  }
  return out;
}
