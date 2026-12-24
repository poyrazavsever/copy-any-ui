export type Plan = {
  id: "tidy" | "steady" | "ahead";
  name: string;
  monthly: number;
  /** Per month when paid yearly: ten percent less. */
  yearly: number;
  text: string;
  inside: string[];
  /** Height of the folder above the drawer edge while nothing is open. */
  rest: number;
};

export const plans: Plan[] = [
  {
    id: "tidy",
    name: "Tidy",
    monthly: 190,
    yearly: 171,
    text: "Your books done properly, so you can stop doing them on Sundays.",
    inside: [
      "150 transactions a month",
      "Books closed by the 15th",
      "Sales tax returns filed",
      "One money call a quarter",
    ],
    rest: 314,
  },
  {
    id: "steady",
    name: "Steady",
    monthly: 420,
    yearly: 378,
    text: "A bookkeeper who knows your name, and payroll that runs on time.",
    inside: [
      "600 transactions a month",
      "Books closed by the 10th",
      "Payroll for up to 10 people",
      "One money call a month",
    ],
    rest: 388,
  },
  {
    id: "ahead",
    name: "Ahead",
    monthly: 860,
    yearly: 774,
    text: "A finance lead for the big decisions, without hiring one.",
    inside: [
      "2,000 transactions a month",
      "Books closed by the 5th",
      "A cash forecast for the year",
      "One money call a week",
    ],
    rest: 462,
  },
];

type Cell = string | boolean;
export const groups: { name: string; rows: [string, Cell, Cell, Cell][] }[] = [
  {
    name: "Bookkeeping",
    rows: [
      ["Transactions a month", "150", "600", "2,000"],
      ["Bank accounts and cards", "2", "5", "No limit"],
      ["Books closed by", "15th", "10th", "5th"],
      ["Your own bookkeeper", false, true, true],
    ],
  },
  {
    name: "Tax and payroll",
    rows: [
      ["Sales tax returns", true, true, true],
      ["Year-end accounts", "$600 a year", true, true],
      ["Payroll", false, "10 people", "40 people"],
    ],
  },
  {
    name: "Advice",
    rows: [
      ["Money calls", "Every quarter", "Every month", "Every week"],
      ["Cash forecast", false, "3 months", "12 months"],
      ["Papers for lenders and investors", false, false, true],
    ],
  },
];
