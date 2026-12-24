export type Plan = {
  name: string;
  price: number;
  /** Calls a month inside the price. */
  included: number;
  /** Price of each 1,000 calls above that. The free plan stops instead. */
  extra: number | null;
  cta: string;
};

export const plans: Plan[] = [
  { name: "Paper plane", price: 0, included: 5_000, extra: null, cta: "Start free" },
  { name: "Balloon", price: 12, included: 50_000, extra: 0.4, cta: "Choose" },
  { name: "Airship", price: 49, included: 250_000, extra: 0.3, cta: "Choose" },
  { name: "Jet", price: 149, included: 1_000_000, extra: 0.2, cta: "Choose" },
  { name: "Rocket", price: 499, included: 5_000_000, extra: 0.1, cta: "Choose" },
];

export type Row = { name: string; note?: string; cells: (string | boolean)[] };

export const groups: { name: string; rows: Row[] }[] = [
  {
    name: "Calls",
    rows: [
      {
        name: "Included",
        note: "Maps and weather alike",
        cells: ["5,000", "50,000", "250,000", "1 million", "5 million"],
      },
      {
        name: "Each extra 1,000",
        note: "Billed at the end of the month",
        cells: [false, "$0.40", "$0.30", "$0.20", "$0.10"],
      },
      {
        name: "Speed limit",
        note: "Calls per second",
        cells: ["2", "10", "50", "200", "1,000"],
      },
    ],
  },
  {
    name: "Maps",
    rows: [
      {
        name: "Your own styles",
        note: "Colours, labels, layers",
        cells: ["1", "3", "10", "25", "No limit"],
      },
      {
        name: "Satellite pictures",
        note: "Down to 50 cm",
        cells: [false, false, true, true, true],
      },
      {
        name: "Maps without signal",
        note: "Download an area to a phone",
        cells: [false, false, false, true, true],
      },
    ],
  },
  {
    name: "Weather",
    rows: [
      {
        name: "Forecast",
        note: "Hour by hour",
        cells: ["2 days", "5 days", "10 days", "15 days", "15 days"],
      },
      {
        name: "Fresh data",
        note: "How often it changes",
        cells: ["6 hours", "1 hour", "15 min", "5 min", "1 min"],
      },
      {
        name: "Past weather",
        note: "For any point on land",
        cells: [false, "30 days", "1 year", "10 years", "40 years"],
      },
      {
        name: "Storm alerts",
        note: "Sent to your server",
        cells: [false, true, true, true, true],
      },
    ],
  },
  {
    name: "Help",
    rows: [
      {
        name: "Who answers",
        note: "Always an engineer",
        cells: ["Forum", "Email", "Email", "Chat", "Phone"],
      },
      {
        name: "First reply",
        cells: [false, "2 days", "Same day", "1 hour", "10 min"],
      },
    ],
  },
];

/** The slider gives each plan one fifth of its length: the range where that plan costs least. */
const edges = [1_000, 5_000, 142_500, 583_000, 2_750_000, 10_000_000];
export const perPlan = 100;
export const lastStep = perPlan * plans.length;

export function callsAt(step: number) {
  const i = Math.min(Math.floor(step / perPlan), plans.length - 1);
  const raw = edges[i] * (edges[i + 1] / edges[i]) ** ((step - i * perPlan) / perPlan);
  const unit = raw < 10_000 ? 100 : raw < 100_000 ? 1_000 : raw < 1_000_000 ? 5_000 : 50_000;
  return Math.round(raw / unit) * unit;
}

/** What a plan costs for this many calls, or null when it cannot serve them. */
export function bill(plan: Plan, calls: number) {
  const over = Math.max(0, calls - plan.included) / 1000;
  if (over && plan.extra === null) return null;
  return { over, total: plan.price + over * (plan.extra ?? 0) };
}

export function cheapest(calls: number) {
  let best = 0;
  let least = Number.POSITIVE_INFINITY;
  plans.forEach((p, i) => {
    const total = bill(p, calls)?.total ?? Number.POSITIVE_INFINITY;
    // At the same price the larger plan wins.
    if (total <= least) {
      least = total;
      best = i;
    }
  });
  return best;
}

export const number = (n: number) => n.toLocaleString("en-US");
export const money = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
