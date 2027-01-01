/** All money is kept in cents, so sums are always exact. */
export type Purchase = { id: string; day: number; what: string; cents: number };
export type Pot = {
  id: string;
  name: string;
  /** What these six months cost, April to September, in euros. */
  before: number[];
  /** A saving pot has a goal and what was put aside up to September, in cents. */
  saving: { goal: number; saved: number } | null;
};
export type Plan = Record<string, number>;
export type MonthId = "oct" | "nov";

export const income = [
  { from: "Noor", cents: 264000 },
  { from: "Jelle", cents: 196000 },
  { from: "child benefit", cents: 26000 },
];
export const INCOME = income.reduce((sum, i) => sum + i.cents, 0);
export const TODAY = 17;
export const months: Record<MonthId, { name: string; days: number; index: number }> = {
  oct: { name: "October", days: 31, index: 9 },
  nov: { name: "November", days: 30, index: 10 },
};
export const pastMonths = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];
const monthNames =
  "January February March April May June July August September October November December".split(
    " ",
  );

/** From the top of the column to its foot. */
export const firstPots: Pot[] = [
  { id: "out", name: "Going out", before: [180, 240, 205, 260, 310, 190], saving: null },
  {
    id: "holiday",
    name: "Holiday",
    before: [200, 200, 250, 0, 150, 250],
    saving: { goal: 180000, saved: 105000 },
  },
  {
    id: "rainy",
    name: "Rainy day",
    before: [300, 300, 300, 200, 200, 400],
    saving: { goal: 600000, saved: 410000 },
  },
  { id: "food", name: "Food", before: [790, 835, 810, 760, 885, 842], saving: null },
  { id: "kids", name: "Children", before: [380, 420, 455, 340, 610, 530], saving: null },
  { id: "way", name: "Getting around", before: [295, 310, 288, 402, 350, 305], saving: null },
  { id: "power", name: "Power, internet", before: [285, 285, 285, 285, 285, 285], saving: null },
  { id: "cover", name: "Insurance", before: [240, 240, 240, 240, 240, 240], saving: null },
  { id: "rent", name: "Rent", before: [1450, 1450, 1450, 1450, 1450, 1450], saving: null },
];

export const firstPlan: Plan = {
  out: 22000,
  holiday: 30000,
  rainy: 40000,
  food: 82000,
  kids: 46000,
  way: 31000,
  power: 28500,
  cover: 24000,
  rent: 145000,
};

const buy = (pot: string, list: [number, string, number][]): [string, Purchase[]] => [
  pot,
  list.map(([day, what, cents], n) => ({ id: `${pot}${n}`, day, what, cents })),
];

export const firstPurchases: Record<string, Purchase[]> = Object.fromEntries([
  buy("out", [
    [16, "Cinema, four seats", 3800],
    [10, "Pizza after swimming", 4650],
    [3, "Coffee with Mirela", 980],
  ]),
  buy("holiday", []),
  buy("rainy", []),
  buy("food", [
    [17, "Market, fruit and cheese", 2385],
    [15, "Weekly shop", 11240],
    [12, "Bakery", 860],
    [8, "Weekly shop", 12475],
    [6, "Butcher", 3190],
    [2, "Weekly shop", 10830],
    [1, "Bakery", 745],
  ]),
  buy("kids", [
    [14, "Winter boots", 6490],
    [9, "School trip", 3500],
    [5, "Swimming club", 4800],
    [2, "School lunches", 9600],
  ]),
  buy("way", [
    [13, "Petrol", 6820],
    [7, "New brake pads, bike", 3400],
    [1, "Two bus passes", 9800],
  ]),
  buy("power", [
    [5, "Internet", 3990],
    [1, "Electricity", 11800],
    [1, "Heating", 9200],
  ]),
  buy("cover", [
    [4, "Car", 7450],
    [1, "Home", 2230],
    [1, "Liability", 820],
  ]),
  buy("rent", [[1, "Flat, warm water included", 145000]]),
]);

export const sum = (list: Purchase[]) => list.reduce((n, p) => n + p.cents, 0);
export const placed = (plan: Plan) => Object.values(plan).reduce((n, c) => n + c, 0);

/** €1,450 or €14.85, cents only when there are some. */
export const euros = (cents: number) =>
  `€${(Math.abs(cents) / 100).toLocaleString("en-GB", {
    minimumFractionDigits: cents % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
export const whole = (cents: number) =>
  `€${Math.round(Math.abs(cents) / 100).toLocaleString("en-GB")}`;

/** The month a goal is reached when `monthly` goes in from `start` on. */
export function reached(goal: number, saved: number, monthly: number, start: number) {
  if (saved >= goal) return "already";
  if (monthly <= 0) return null;
  const n = Math.ceil((goal - saved) / monthly) - 1 + start;
  return `${monthNames[n % 12]} ${2027 + Math.floor(n / 12)}`;
}
