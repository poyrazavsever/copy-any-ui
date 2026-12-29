import { due, end, NEXT, NOW, stylists, type Visit } from "./data";

export type Gap = { stylist: number; start: number; length: number };

/** The shortest visit on the list takes half an hour, so shorter gaps cannot be sold. */
const SELLABLE = 30;

const byStart = (a: Visit, b: Visit) => a.start - b.start;

/**
 * Puts one visit into a slot and lets the neighbours make room: whoever was earlier moves up,
 * whoever was later moves down, and only as far as needed. Finished visits and people already
 * in the chair stay where they are. Returns null when the column is too full.
 */
export function settle(all: Visit[], id: string, stylist: number, wanted: number): Visit[] | null {
  const me = all.find((v) => v.id === id);
  if (!me) return null;
  const column = all.filter((v) => v.stylist === stylist && v.id !== id);
  const fixed = column.filter((v) => v.status !== "booked").map(end);
  const low = Math.max(NEXT, stylists[stylist].from, ...fixed);
  const high = stylists[stylist].to;
  if (high - low < me.length) return null;

  const start = Math.min(Math.max(wanted, low), high - me.length);
  const middle = start + me.length / 2;
  const others = column.filter((v) => v.status === "booked").sort(byStart);
  const row = [
    ...others.filter((v) => v.start + v.length / 2 < middle),
    { ...me, stylist, start },
    ...others.filter((v) => v.start + v.length / 2 >= middle),
  ].map((v) => ({ ...v }));
  const mine = row.findIndex((v) => v.id === id);

  const pushUp = (from: number, limit: number) => {
    let edge = limit;
    for (let i = from; i >= 0; i--) {
      row[i].start = Math.min(row[i].start, edge - row[i].length);
      edge = row[i].start;
    }
  };
  const pushDown = (from: number, limit: number) => {
    let edge = limit;
    for (let i = from; i < row.length; i++) {
      row[i].start = Math.max(row[i].start, edge);
      edge = end(row[i]);
    }
  };
  pushUp(mine - 1, start);
  pushDown(0, low);
  pushUp(row.length - 1, high);
  if (row[0].start < low) return null;

  const moved = new Map(row.map((v) => [v.id, v]));
  return all.map((v) => moved.get(v.id) ?? v);
}

/** Every stretch of free time that is long enough to sell, first one first. */
export function gaps(all: Visit[]): Gap[] {
  const found: Gap[] = [];
  stylists.forEach((who, stylist) => {
    let from = Math.max(NEXT, who.from);
    const column = all.filter((v) => v.stylist === stylist).sort(byStart);
    for (const v of column) {
      if (v.start - from >= SELLABLE) found.push({ stylist, start: from, length: v.start - from });
      from = Math.max(from, end(v));
    }
    if (who.to - from >= SELLABLE) found.push({ stylist, start: from, length: who.to - from });
  });
  return found.sort((a, b) => a.start - b.start || a.stylist - b.stylist);
}

export function totals(all: Visit[]) {
  const people = all.filter((v) => v.kind !== "break");
  const sum = (list: Visit[]) => list.reduce((n, v) => n + due(v), 0);
  const paid = people.filter((v) => v.status === "done");
  return {
    visits: people.length,
    paid: paid.length,
    till: sum(paid),
    open: sum(people.filter((v) => v.status !== "done")),
    free: gaps(all).reduce((n, g) => n + g.length, 0),
  };
}

/** What a stylist is doing at this moment, and until when. */
export function rightNow(all: Visit[], stylist: number) {
  const column = all.filter((v) => v.stylist === stylist).sort(byStart);
  const chair = column.find((v) => v.status === "chair");
  if (chair) return { busy: true, until: end(chair) };
  const next = column.find((v) => v.status === "booked" && v.start >= NOW);
  return { busy: false, until: next?.start ?? stylists[stylist].to };
}
