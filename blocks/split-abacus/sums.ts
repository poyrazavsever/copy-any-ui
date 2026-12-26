/* All the arithmetic, in whole cents. Nothing here knows about the screen. */

export const people = ["Mara", "Idris", "Tove", "Luca", "Wen"];
export const ROD = 10;
/** Beads that stand for one even share. */
export const EACH = 4;

export type Item = { id: number; name: string; cents: number; who: boolean[] };
export type Mode = "even" | "share" | "item";
export type Expense = {
  id: number;
  name: string;
  cents: number;
  payer: number;
  mode: Mode;
  /** Who takes part. */
  inn: boolean[];
  /** Beads slid across for each person; together always four for every person who takes part. */
  beads: number[];
  items: Item[];
};
export type Payment = { from: number; to: number; cents: number };

const sum = (a: number[]) => a.reduce((v, n) => v + n, 0);

/** Shares out a sum by weight. Cents that are left over go to the largest fractions. */
export function split(cents: number, weights: number[]): number[] {
  const all = sum(weights);
  if (!all) return weights.map(() => 0);
  const parts = weights.map((w) => Math.floor((cents * w) / all));
  const order = weights
    .map((w, i) => ({ i, rest: (cents * w) % all }))
    .filter((o) => weights[o.i] > 0)
    .sort((a, b) => b.rest - a.rest || a.i - b.i);
  for (let left = cents - sum(parts), k = 0; left > 0; left--, k++)
    parts[order[k % order.length].i]++;
  return parts;
}

export const evenBeads = (inn: boolean[]) => inn.map((yes) => (yes ? EACH : 0));
export const restOf = (e: Expense) => e.cents - sum(e.items.map((i) => i.cents));

/** What each person owes for one expense. */
export function shares(e: Expense): number[] {
  if (e.mode === "even") return split(e.cents, e.inn.map(Number));
  if (e.mode === "share") return split(e.cents, e.beads);
  const out = people.map(() => 0);
  const add = (cents: number, who: boolean[]) => {
    split(cents, (who.some(Boolean) ? who : e.inn).map(Number)).forEach((c, i) => {
      out[i] += c;
    });
  };
  for (const item of e.items) add(item.cents, item.who);
  add(restOf(e), e.inn);
  return out;
}

/** The beads to show: exact for shares, the nearest whole beads for items. */
export function beadsOf(e: Expense): number[] {
  if (e.mode === "even") return evenBeads(e.inn);
  if (e.mode === "share") return e.beads;
  const all = EACH * Math.max(1, e.inn.filter(Boolean).length);
  return fit(split(all, shares(e)), all);
}

/** No rod holds more than ten beads; what is too much moves on to the emptiest rods. */
function fit(beads: number[], all: number) {
  const out = beads.map((b) => Math.min(ROD, b));
  while (sum(out) < Math.min(all, ROD * out.length)) {
    const i = out.indexOf(Math.min(...out));
    out[i]++;
  }
  return out;
}

/** One person's beads change; the others answer one bead at a time, so that the total stays. */
export function answer(before: number[], inn: boolean[], person: number, wish: number): number[] {
  const all = sum(before);
  const others = before.map((_, i) => i).filter((i) => i !== person && inn[i]);
  const most = Math.min(ROD, all);
  const least = Math.max(0, all - others.length * ROD);
  const now = Math.max(least, Math.min(most, Math.round(wish)));
  const out = [...before];
  out[person] = now;
  if (!others.length) return before;
  for (let gap = sum(out) - all; gap !== 0; gap = sum(out) - all) {
    const able = others.filter((i) => (gap > 0 ? out[i] > 0 : out[i] < ROD));
    const pick = able.reduce((a, b) =>
      gap > 0 ? (out[b] > out[a] ? b : a) : out[b] < out[a] ? b : a,
    );
    out[pick] += gap > 0 ? -1 : 1;
  }
  return out;
}

/** Someone joins or leaves an expense. */
export function join(e: Expense, person: number): Expense {
  const inn = e.inn.map((v, i) => (i === person ? !v : v));
  if (!inn.some(Boolean)) return e;
  const all = EACH * inn.filter(Boolean).length;
  const beads = e.beads.map((b, i) => (i === person ? (inn[i] ? EACH : 0) : b));
  while (sum(beads) !== all) {
    const more = sum(beads) < all;
    const able = beads
      .map((_, i) => i)
      .filter((i) => inn[i] && (more ? beads[i] < ROD : beads[i] > 0));
    const pick = able.reduce((a, b) =>
      more ? (beads[b] < beads[a] ? b : a) : beads[b] > beads[a] ? b : a,
    );
    beads[pick] += more ? 1 : -1;
  }
  /* Whoever leaves the bill leaves its items too. */
  const items = e.items.map((item) => {
    const who = item.who.map((v, i) => v && inn[i]);
    return { ...item, who: who.some(Boolean) ? who : inn };
  });
  return { ...e, inn, beads, items };
}

/** Paid minus owed. Above zero: gets money back. */
export function balances(list: Expense[], done: Payment[]): number[] {
  const out = people.map(() => 0);
  for (const e of list) {
    out[e.payer] += e.cents;
    shares(e).forEach((c, i) => {
      out[i] -= c;
    });
  }
  for (const p of done) {
    out[p.from] += p.cents;
    out[p.to] -= p.cents;
  }
  return out;
}

/**
 * The fewest payments that make everybody even. Every group of people whose balances add up to
 * zero saves one payment, so the split into the most such groups is the best one. With this few
 * people all splits can be tried.
 */
export function settle(balance: number[]): Payment[] {
  const open = balance.map((_, i) => i).filter((i) => balance[i] !== 0);
  const zero = (set: number[]) => sum(set.map((i) => balance[i])) === 0;
  const best = (set: number[]): number[][] => {
    if (!set.length) return [];
    let found: number[][] = [set];
    const [first, ...rest] = set;
    for (let mask = 0; mask < 1 << rest.length; mask++) {
      const group = [first, ...rest.filter((_, k) => mask & (1 << k))];
      if (group.length === set.length || !zero(group)) continue;
      const next = [group, ...best(set.filter((i) => !group.includes(i)))];
      if (next.length > found.length) found = next;
    }
    return found;
  };
  const out: Payment[] = [];
  for (const group of best(open)) {
    const left = new Map(group.map((i) => [i, balance[i]]));
    for (;;) {
      const rows = [...left].filter(([, v]) => v !== 0).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      if (!rows.length) break;
      const [from, low] = rows[0];
      const [to, high] = rows[rows.length - 1];
      const cents = Math.min(-low, high);
      out.push({ from, to, cents });
      left.set(from, low + cents);
      left.set(to, high - cents);
    }
  }
  return out.sort((a, b) => a.from - b.from || a.to - b.to);
}

const all = [true, true, true, true, true];
const who = (...n: number[]) => people.map((_, i) => n.includes(i));

export const trip: Expense[] = [
  {
    id: 1,
    name: "Cabin, two nights",
    cents: 41200,
    payer: 0,
    mode: "even",
    inn: all,
    beads: evenBeads(all),
    items: [],
  },
  {
    id: 2,
    name: "Dinner at the harbour",
    cents: 18640,
    payer: 1,
    mode: "share",
    inn: all,
    beads: [5, 5, 3, 5, 2],
    items: [
      { id: 1, name: "Soup for everybody", cents: 4750, who: all },
      { id: 2, name: "Two grilled trout", cents: 5200, who: who(0, 3) },
      { id: 3, name: "Mushroom pie", cents: 2150, who: who(2) },
      { id: 4, name: "Lamb and potatoes", cents: 2840, who: who(1) },
      { id: 5, name: "Two bottles of wine", cents: 3700, who: who(0, 1, 3, 4) },
    ],
  },
  {
    id: 3,
    name: "Groceries",
    cents: 9635,
    payer: 2,
    mode: "even",
    inn: all,
    beads: evenBeads(all),
    items: [],
  },
  {
    id: 4,
    name: "Rowing boat",
    cents: 8400,
    payer: 4,
    mode: "even",
    inn: who(0, 1, 3, 4),
    beads: evenBeads(who(0, 1, 3, 4)),
    items: [],
  },
  {
    id: 5,
    name: "Fuel",
    cents: 5870,
    payer: 3,
    mode: "even",
    inn: all,
    beads: evenBeads(all),
    items: [],
  },
  {
    id: 6,
    name: "Firewood and ice",
    cents: 1725,
    payer: 2,
    mode: "even",
    inn: all,
    beads: evenBeads(all),
    items: [],
  },
];

export const currencies = ["EUR", "GBP", "USD", "CHF", "SEK"] as const;
export type Currency = (typeof currencies)[number];

const formats = new Map<string, Intl.NumberFormat>();
export function money(cents: number, currency: Currency) {
  let f = formats.get(currency);
  if (!f) {
    f = new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
    });
    formats.set(currency, f);
  }
  return f.format(cents / 100);
}

/** Reads "12", "12.5" or "12,50" as cents; anything else is null. */
export function readCents(text: string): number | null {
  const m = text.trim().match(/^(\d{1,6})(?:[.,](\d{1,2}))?$/);
  if (!m) return null;
  return Number(m[1]) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}
