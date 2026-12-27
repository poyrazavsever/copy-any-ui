import { BOOKS, type Book } from "./books";

/**
 * Where every book stands. A row is 1000 units wide, whatever the screen, so the same numbers work as
 * container units in CSS (before any script runs) and as pixels in the engine.
 */
export type Spot = { d: number; h: number; row: number; lying: boolean };
type Item = { id: string } | { gap: number } | { pile: string[]; wide: number };
export type Plan = {
  rows: number;
  /** Tallest book, distance from board to board. */
  high: number;
  pitch: number;
  spots: Record<string, Spot>;
  lines: Item[][];
};
export type Rest = { x: number; y: number; angle: number };

const PILE = ["mud", "cupboard", "otter", "moon"];
const LEAN_AT_ONCE = 3;
const MOST = (25 * Math.PI) / 180;

const upright = BOOKS.filter((b) => !PILE.includes(b.id)).map((b) => b.id);
const weight = (b: Book) => 34 + (Math.max(96, b.pages) - 96) / 21;

function plan(rows: number, high: number, pitch: number, pileAt: number, gaps: number[]): Plan {
  const book = (id: string) => BOOKS.find((b) => b.id === id) as Book;
  const wide = Math.max(...PILE.map((id) => book(id).tall)) * high + 8;
  // Share the books out so that every row carries about the same.
  const things: ({ id: string } | { pile: string[] })[] = upright.map((id) => ({ id }));
  things.splice(pileAt, 0, { pile: PILE });
  const loose = 34;
  const total = upright.reduce((n, id) => n + weight(book(id)), 0);
  const unit = (rows * (1000 - loose) - wide) / total;
  const size = (t: (typeof things)[number]) => ("id" in t ? weight(book(t.id)) * unit : wide);
  const lines: (typeof things)[] = Array.from({ length: rows }, () => []);
  let row = 0;
  let filled = 0;
  for (const thing of things) {
    if (row < rows - 1 && filled + size(thing) / 2 > 1000 - loose) {
      row++;
      filled = 0;
    }
    lines[row].push(thing);
    filled += size(thing);
  }
  const spots: Record<string, Spot> = {};
  const full = lines.map((l, r) => {
    // Every row is filled, but no book gets much thicker for it.
    const pile = l.some((t) => "pile" in t) ? wide : 0;
    const sum = l.reduce((n, t) => n + size(t), 0) - pile;
    const scale = Math.min(1.2, (1000 - loose - pile) / sum);
    const books = sum * scale + pile;
    const items: Item[] = [];
    const spare = 1000 - books;
    const at = gaps.slice(r * 2, r * 2 + 2);
    l.forEach((t, i) => {
      if ("id" in t) {
        const b = book(t.id);
        spots[t.id] = { d: size(t) * scale, h: b.tall * high, row: r, lying: false };
        items.push(t);
      } else {
        for (const id of t.pile)
          spots[id] = {
            d: Math.max(28, 40 * scale * unit),
            h: book(id).tall * high,
            row: r,
            lying: true,
          };
        items.push({ pile: t.pile, wide });
      }
      if (at.includes(i + 1)) items.push({ gap: spare / at.length });
    });
    return items;
  });
  return { rows, high, pitch, spots, lines: full };
}

/** One long shelf on wide screens, two on tablets, four on phones. */
export const PLANS = {
  a: plan(1, 296, 306, 18, [7, 23]),
  b: plan(2, 380, 420, 22, [5, 10, 4, 11]),
  c: plan(4, 610, 680, 21, [4, 7, 3, 6, 3, 5, 3, 5]),
};
export type Size = keyof typeof PLANS;

/**
 * Lets the books fall as they may: where one is missing, up to three on the right tip over until the
 * first touches its neighbour. In front of the pile, which cannot tip, those on the left do it.
 */
export function settle(p: Plan, here: (id: string) => boolean): Record<string, Rest> {
  const out: Record<string, Rest> = {};
  for (const line of p.lines) {
    let edge = 0; // how far the shelf is filled
    let hole = 0; // free room right before the next book
    let tipped = 99; // books since the last hole
    let shift = 0;
    let angle = 0;
    let before: { id: string; right: number }[] = [];
    const reach = (h: number, neighbour: number, a: number) =>
      Math.min(h * Math.sin(a), neighbour * Math.tan(a));
    const angleFor = (h: number, neighbour: number, room: number) =>
      Math.min(MOST, Math.max(Math.asin(Math.min(1, room / h)), Math.atan(room / neighbour)));
    const tipRight = (room: number, neighbour: number) => {
      const group = before.slice(-LEAN_AT_ONCE).reverse();
      if (!group.length) return;
      const a = angleFor(p.spots[group[0].id].h, neighbour, room);
      let foot = group[0].right + room - reach(p.spots[group[0].id].h, neighbour, a);
      for (const { id } of group) {
        const { d, h } = p.spots[id];
        out[id] = {
          x: foot - (d / 2) * Math.cos(a) + (h / 2) * Math.sin(a),
          y: (h / 2) * Math.cos(a) + (d / 2) * Math.sin(a),
          angle: a,
        };
        foot -= d / Math.cos(a);
      }
    };
    for (const item of line) {
      if ("gap" in item) {
        hole += item.gap;
        continue;
      }
      if ("pile" in item) {
        const left = item.pile.filter(here);
        if (!left.length) {
          hole += item.wide;
          continue;
        }
        const high = left.reduce((n, id) => n + p.spots[id].d, 0);
        if (hole > 1) tipRight(hole, high);
        edge += hole;
        let y = 0;
        for (const id of left) {
          const { d } = p.spots[id];
          const nudge = ((PILE.indexOf(id) * 37) % 11) - 5;
          out[id] = { x: edge + item.wide / 2 + nudge, y: y + d / 2, angle: -Math.PI / 2 };
          y += d;
        }
        edge += item.wide;
        hole = 0;
        tipped = 99;
        before = [];
        continue;
      }
      const { d, h } = p.spots[item.id];
      if (!here(item.id)) {
        hole += d;
        continue;
      }
      if (hole > 1) {
        const last = before.at(-1);
        const neighbour = last ? p.spots[last.id].h : p.high * 1.4;
        angle = angleFor(h, neighbour, hole);
        edge += hole;
        shift = edge - hole + reach(h, neighbour, angle);
        tipped = 0;
        hole = 0;
        before = [];
      }
      if (tipped < LEAN_AT_ONCE) {
        out[item.id] = {
          x: shift + (d / 2) * Math.cos(angle) - (h / 2) * Math.sin(angle),
          y: (h / 2) * Math.cos(angle) + (d / 2) * Math.sin(angle),
          angle: -angle,
        };
        shift += d / Math.cos(angle);
        tipped++;
      } else {
        out[item.id] = { x: edge + d / 2, y: h / 2, angle: 0 };
        before.push({ id: item.id, right: edge + d });
      }
      edge += d;
    }
    if (hole > 1) tipRight(hole, p.high * 1.4);
  }
  return out;
}
