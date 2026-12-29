/** Every price on the page comes from this file. Whole pounds a month, without VAT. */

export const MOST = 12;
export const START = 5;
/** Paying for a year costs ten months. */
export const YEAR = 10;
export const VAT = 0.2;

export type PlanId = "trim" | "cut" | "full";
export type ExtraId = "reminders" | "photos" | "stock" | "till" | "rota";

export type Plan = {
  id: PlanId;
  name: string;
  base: number;
  chair: number;
  /** Most chairs the plan takes on this page. */
  upTo: number;
  /** Extras that are already in the price. */
  has: ExtraId[];
};

export type Extra = {
  id: ExtraId;
  name: string;
  text: string;
  price: number;
  perChair: boolean;
};

export const plans: Plan[] = [
  { id: "trim", name: "Trim", base: 0, chair: 12, upTo: 4, has: [] },
  { id: "cut", name: "Cut & Dry", base: 19, chair: 8, upTo: MOST, has: ["photos"] },
  {
    id: "full",
    name: "Full Head",
    base: 42,
    chair: 5,
    upTo: MOST,
    has: ["photos", "reminders", "stock"],
  },
];

export const extras: Extra[] = [
  {
    id: "reminders",
    name: "Text reminders",
    text: "A text the day before. Clients answer yes or move the appointment.",
    price: 2,
    perChair: true,
  },
  {
    id: "photos",
    name: "Client photos",
    text: "Before and after, kept with the colour formula.",
    price: 5,
    perChair: false,
  },
  {
    id: "stock",
    name: "Stock list",
    text: "Counts tubes and bottles, and writes the reorder list.",
    price: 8,
    perChair: false,
  },
  {
    id: "till",
    name: "Card till",
    text: "Take the money at the desk and close the day in one go.",
    price: 9,
    perChair: false,
  },
  {
    id: "rota",
    name: "Rota and wages",
    text: "Shifts, holidays and commission, ready for payday.",
    price: 3,
    perChair: true,
  },
];

export const extraSum = (e: Extra, chairs: number) => (e.perChair ? e.price * chairs : e.price);

export const planById = (id: PlanId) => plans.find((p) => p.id === id) ?? plans[0];

export function monthly(plan: Plan, chairs: number, on: ExtraId[]) {
  const added = extras.filter((e) => on.includes(e.id) && !plan.has.includes(e.id));
  return plan.base + plan.chair * chairs + added.reduce((sum, e) => sum + extraSum(e, chairs), 0);
}

/** The cheapest plan with room. When two cost the same, the one with more in it wins. */
export function cheapest(chairs: number, on: ExtraId[]) {
  return plans
    .filter((p) => chairs <= p.upTo)
    .reduce((best, p) => (monthly(p, chairs, on) <= monthly(best, chairs, on) ? p : best));
}

const digits = new Intl.NumberFormat("en-GB");
const pence = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const pounds = (n: number) => `£${Number.isInteger(n) ? digits.format(n) : pence.format(n)}`;

export const chairsText = (n: number) => `${n} ${n === 1 ? "chair" : "chairs"}`;

const list = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/** One sentence under each plan: why it is the cheapest, or how far off it is. */
export function reason(plan: Plan, chairs: number, on: ExtraId[], times: number) {
  const best = cheapest(chairs, on);
  const cost = (p: Plan) => monthly(p, chairs, on) * times;

  if (chairs > plan.upTo) {
    return `For ${chairs} it would come to ${pounds(cost(plan))}, so ${best.name} is the better buy.`;
  }
  if (plan.id !== best.id) {
    const gap = cost(plan) - cost(best);
    return gap === 0
      ? `The same price as ${best.name}, with less in it.`
      : `${pounds(gap)} more than ${best.name}.`;
  }

  const next = plans
    .filter((p) => p.id !== plan.id && chairs <= p.upTo)
    .reduce((a, b) => (cost(b) < cost(a) ? b : a));
  const gap = cost(next) - cost(plan);
  const tail =
    gap === 0
      ? `Same price as ${next.name}, with more in it.`
      : `${pounds(gap)} less than ${next.name}.`;
  const free = extras.filter(
    (e) => on.includes(e.id) && plan.has.includes(e.id) && !next.has.includes(e.id),
  );

  if (plan.base === 0) return `No base fee, you only pay for chairs. ${tail}`;
  if (cheapest(chairs, []).id !== plan.id && free.length > 0) {
    return `Already in the price: ${list(free.map((e) => e.name.toLowerCase()))}. ${tail}`;
  }
  return `With ${chairsText(chairs)}, ${pounds(plan.chair * times)} a chair makes up for the base fee. ${tail}`;
}
