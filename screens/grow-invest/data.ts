export type CompanyId = "fernway" | "oatmoor" | "solvane" | "kitewell";
export type Range = "Day" | "Month" | "Year";
export const RANGES: Range[] = ["Day", "Month", "Year"];

export type Company = {
  id: CompanyId;
  name: string;
  what: string;
  /** Its colour in the list, and of its line. */
  color: "coral" | "mint" | "leaf" | "blush";
  /** Prices in euros, oldest first. The last one is the price now, the same in every range. */
  prices: Record<Range, number[]>;
};

/** Four made up companies. */
export const COMPANIES: Company[] = [
  {
    id: "fernway",
    name: "Fernway Rail",
    what: "Night trains and small stations",
    color: "coral",
    prices: {
      Day: [
        47.6, 47.58, 47.72, 47.67, 47.49, 47.54, 47.7, 47.95, 47.69, 47.5, 47.75, 47.89, 48.21,
        48.34, 48.23, 48.12, 48.6, 48.4, 48.17, 47.96, 48.05, 48.11, 48.12, 48.16, 48.2,
      ],
      Month: [
        45.1, 45.62, 45.38, 44.9, 45.24, 45.96, 46.4, 46.12, 45.7, 45.88, 46.55, 47.02, 46.8, 47.3,
        47.86, 47.52, 46.94, 46.7, 47.1, 47.64, 48.02, 47.8, 48.36, 48.52, 48.2,
      ],
      Year: [
        42.3, 42.83, 43.76, 43.35, 44.63, 44.49, 46.23, 46.63, 46.34, 44.95, 46.11, 46.61, 48.62,
        47.41, 47.87, 48.21, 48.21, 48.19, 48.2, 47.18, 46.43, 46.77, 47.64, 48.27, 48.2,
      ],
    },
  },
  {
    id: "oatmoor",
    name: "Oatmoor Foods",
    what: "Oats, flour and bread",
    color: "mint",
    prices: {
      Day: [
        21.7, 21.75, 21.77, 21.76, 21.79, 21.9, 21.81, 21.7, 21.84, 21.8, 21.82, 21.83, 21.66,
        21.85, 21.92, 21.83, 21.82, 21.75, 21.61, 21.57, 21.57, 21.59, 21.57, 21.53, 21.5,
      ],
      Month: [
        20.9, 20.95, 21.13, 21.09, 20.72, 20.58, 20.76, 21.01, 21.45, 21.12, 21.15, 21.34, 21.28,
        20.67, 21.06, 21.73, 21.89, 21.51, 21.38, 21.44, 21.87, 21.76, 21.62, 21.6, 21.5,
      ],
      Year: [
        22.4, 22.53, 22.32, 22.58, 23.19, 23.36, 23.25, 21.81, 21.44, 21.22, 21.1, 21.67, 21.52,
        22.08, 22.04, 21.76, 21.81, 22.03, 22.43, 21.87, 21.66, 21.21, 21.7, 21.73, 21.5,
      ],
    },
  },
  {
    id: "solvane",
    name: "Solvane Energy",
    what: "Solar roofs for farms",
    color: "leaf",
    prices: {
      Day: [
        95.1, 94.88, 94.97, 95.09, 95.81, 95.84, 95.46, 94.52, 95.33, 95.46, 94.88, 95.15, 94.67,
        96.29, 96.56, 96.56, 96.28, 95.33, 95.43, 95.11, 95.6, 95.34, 95.55, 95.9, 96.0,
      ],
      Month: [
        97.4, 96.17, 96.75, 97.42, 96.42, 95.75, 95.19, 94.28, 94.2, 96.35, 97.23, 99.43, 98.52,
        97.8, 96.28, 96.17, 94.7, 93.09, 94.76, 96.72, 97.12, 97.42, 96.81, 96.17, 96.0,
      ],
      Year: [
        81.6, 80.62, 78.83, 77.2, 78.7, 80.56, 80.78, 86.46, 87.36, 89.25, 92.5, 89.52, 84.46, 88.3,
        87.35, 92.22, 93.27, 96.0, 97.48, 91.39, 93.96, 93.49, 93.78, 94.84, 96.0,
      ],
    },
  },
  {
    id: "kitewell",
    name: "Kitewell Health",
    what: "Tools for small clinics",
    color: "blush",
    prices: {
      Day: [
        33.0, 33.1, 32.97, 32.93, 32.69, 32.74, 32.89, 32.83, 32.92, 32.99, 33.14, 33.01, 32.91,
        32.85, 33.15, 33.27, 33.2, 33.2, 33.18, 33.16, 33.11, 33.08, 33.03, 33.06, 33.1,
      ],
      Month: [
        31.8, 31.93, 31.93, 32.0, 32.16, 31.95, 32.11, 32.27, 32.0, 31.8, 31.6, 31.44, 32.11, 31.32,
        31.6, 31.68, 31.75, 32.1, 32.78, 32.86, 32.86, 32.8, 32.91, 33.08, 33.1,
      ],
      Year: [
        30.2, 29.5, 29.11, 28.52, 29.75, 30.33, 30.34, 31.98, 31.23, 32.03, 32.68, 31.01, 29.84,
        29.61, 31.17, 32.7, 31.49, 32.76, 32.39, 32.2, 32.1, 32.31, 32.09, 32.55, 33.1,
      ],
    },
  },
];

/** Shares owned, and cash in cents. */
export const OWNED: Record<CompanyId, number> = {
  fernway: 14,
  oatmoor: 30,
  solvane: 9,
  kitewell: 20,
};
export const CASH = 42000;

export const priceOf = (company: Company) => company.prices.Day[company.prices.Day.length - 1] ?? 0;
export const worth = (company: Company, shares: number) =>
  Math.round(shares * priceOf(company) * 100);

/** "Up 6.4%" or "Down 1.2%" from the start of a range to the point given. */
export function change(prices: number[], at = prices.length - 1) {
  const first = prices[0] ?? 1;
  const percent = (((prices[at] ?? first) - first) / first) * 100;
  return `${percent < 0 ? "Down" : "Up"} ${Math.abs(percent).toFixed(1)}%`;
}

const LAST: Record<Range, string> = { Day: "today", Month: "this month", Year: "this year" };
/** Every range has 25 points: one an hour, about one a day, or two a month. */
export function moment(range: Range, at: number) {
  const back = 24 - at;
  if (back === 0) return LAST[range];
  const say = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"} ago`;
  if (range === "Day") return say(back, "hour");
  if (range === "Month") return say(Math.round(back * 1.25), "day");
  return say(Math.round(back * 2.17), "week");
}

/** 326580 becomes €3,265.80 */
export const money = (cents: number) =>
  `€${(cents / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",")}`;
