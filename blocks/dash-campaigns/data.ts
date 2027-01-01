/**
 * How an advert answers to money. `reach` is how many views it could get in a month at most;
 * the first euros reach new people fast, later ones slower (`ease` is that bend, in euros).
 */
export type Advert = {
  id: string;
  name: string;
  about: string;
  reach: number;
  ease: number;
  clicks: number;
  orders: number;
  /** Days on which it is sent or posted. Without them the orders spread over the month. */
  peaks?: number[];
};
export type MonthId = "april" | "may";
export type Month = { id: MonthId; name: string; short: string; days: number; budget: number };
export type Plan = { spend: Record<string, number>; paused: Record<string, boolean> };
export type Row = {
  id: string;
  name: string;
  paused: boolean;
  spent: number;
  seen: number;
  clicked: number;
  ordered: number;
};

export const STEP = 50;

export const adverts: Advert[] = [
  {
    id: "search",
    name: "Search",
    about: "Shown to people who look for a bicycle bag.",
    reach: 41700,
    ease: 1500,
    clicks: 0.06,
    orders: 0.05,
  },
  {
    id: "photo",
    name: "Photo advert",
    about: "One picture and one line, in cycling magazines online.",
    reach: 150000,
    ease: 1600,
    clicks: 0.012,
    orders: 0.05,
  },
  {
    id: "film",
    name: "Short film",
    about: "Twenty seconds along the coast, no talking.",
    reach: 233000,
    ease: 1800,
    clicks: 0.006,
    orders: 0.05,
  },
  {
    id: "letter",
    name: "Newsletter",
    about: "Two letters a month to people who asked for them.",
    reach: 4200,
    ease: 160,
    clicks: 0.125,
    orders: 0.11,
    peaks: [7, 21],
  },
  {
    id: "card",
    name: "Printed card",
    about: "Lies in bicycle workshops. A scan of its code counts as a click.",
    reach: 9000,
    ease: 1600,
    clicks: 0.05,
    orders: 0.1,
  },
];

export const months: Month[] = [
  { id: "april", name: "April", short: "Apr", days: 30, budget: 3600 },
  { id: "may", name: "May", short: "May", days: 31, budget: 4000 },
];

/** April is over and stays as it was. May is the plan you can change. */
export const plans: Record<MonthId, Plan> = {
  april: {
    spend: { search: 1000, photo: 1100, film: 800, letter: 100, card: 600 },
    paused: {},
  },
  may: {
    spend: { search: 1400, photo: 900, film: 700, letter: 200, card: 450 },
    paused: {},
  },
};

export const results = (a: Advert, spent: number) => {
  const seen = Math.round(a.reach * (1 - Math.exp(-spent / a.ease)));
  const clicked = Math.round(seen * a.clicks);
  return { seen, clicked, ordered: Math.round(clicked * a.orders) };
};

export const rowsOf = (plan: Plan): Row[] =>
  adverts.map((a) => {
    const paused = Boolean(plan.paused[a.id]);
    const spent = paused ? 0 : plan.spend[a.id];
    return { id: a.id, name: a.name, paused, spent, ...results(a, spent) };
  });

export const totalOf = (rows: Row[]) =>
  rows.reduce(
    (sum, r) => ({
      spent: sum.spent + r.spent,
      seen: sum.seen + r.seen,
      clicked: sum.clicked + r.clicked,
      ordered: sum.ordered + r.ordered,
    }),
    { spent: 0, seen: 0, clicked: 0, ordered: 0 },
  );

/** Whole orders for every day of the month; they add up to `orders`. */
export const byDay = (a: Advert, orders: number, days: number) => {
  const weight = Array.from({ length: days }, (_, i) => {
    const day = i + 1;
    const since = a.peaks?.map((p) => day - p).filter((n) => n >= 0) ?? [];
    if (a.peaks) return since.length ? 1 / (1 + Math.min(...since)) ** 1.6 : 0;
    return 1 + 0.45 * Math.sin(day * 0.9 + a.reach) + 0.3 * Math.sin(day * 2.3 + a.ease);
  });
  const all = weight.reduce((x, y) => x + y, 0);
  let carry = 0;
  let given = 0;
  return weight.map((w) => {
    carry += (w / all) * orders;
    const n = Math.round(carry) - given;
    given += n;
    return n;
  });
};

export const euro = (n: number) => `€${n.toLocaleString("en-GB")}`;
export const count = (n: number) => n.toLocaleString("en-GB");
export const each = (spent: number, ordered: number) =>
  ordered
    ? `€${(spent / ordered).toLocaleString("en-GB", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`
    : "–";
