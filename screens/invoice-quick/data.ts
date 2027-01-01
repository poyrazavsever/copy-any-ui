export type State = "owed" | "late" | "paid";
/** How far an invoice has come: sent, seen, reminded, paid. */
export type Step = 0 | 1 | 2 | 3;

export type Invoice = {
  id: number;
  client: string;
  /** In cents, tax included. */
  sum: number;
  /** Days until it is due; below zero it is late. */
  days: number;
  step: Step;
  /** When each step happened, as far as it has come. */
  when: string[];
};

/** One line of work: how many, and the price of one in cents. */
export type Line = { id: number; name: string; count: number; price: number };
export type Draft = { client: string; days: number; lines: Line[] };

export const ME = "Nora Lind";
export const MONTH = "March";
export const TODAY = "13 March";
export const TAX = 20;
export const TERMS = [7, 14, 30];

export const INVOICES: Invoice[] = [
  {
    id: 26,
    client: "Harbour Dental",
    sum: 96000,
    days: -9,
    step: 1,
    when: ["18 February", "19 February"],
  },
  { id: 29, client: "Tall Pine Cafe", sum: 126000, days: 6, step: 1, when: ["5 March", "6 March"] },
  { id: 30, client: "Fold Studio", sum: 84000, days: 12, step: 0, when: ["11 March"] },
  {
    id: 28,
    client: "Moss Ceramics",
    sum: 60000,
    days: 0,
    step: 3,
    when: ["24 February", "24 February", "", "9 March"],
  },
  {
    id: 27,
    client: "Bell and Crane",
    sum: 192000,
    days: 0,
    step: 3,
    when: ["20 February", "21 February", "2 March", "4 March"],
  },
];

/** What is already written when the new invoice opens. */
export const DRAFT: Draft = {
  client: "Olive Bakery",
  days: 14,
  lines: [
    { id: 1, name: "Menu drawings", count: 6, price: 12000 },
    { id: 2, name: "Corrections, hours", count: 2, price: 6500 },
  ],
};
export const EMPTY: Draft = {
  client: "",
  days: 14,
  lines: [{ id: 1, name: "", count: 1, price: 0 }],
};

export const stateOf = (one: Invoice): State =>
  one.step === 3 ? "paid" : one.days < 0 ? "late" : "owed";

export const add = (list: Invoice[]) => list.reduce((all, one) => all + one.sum, 0);

export const bill = (lines: Line[]) => {
  const work = lines.reduce((all, line) => all + line.count * line.price, 0);
  const tax = Math.round((work * TAX) / 100);
  return { work, tax, total: work + tax };
};

/** 102000 becomes €1,020.00; `short` leaves the cents off when there are none. */
export const euros = (cents: number, short = false) => {
  const whole = String(Math.floor(cents / 100)).replace(/\B(?=(\d{3})+$)/g, ",");
  const rest = cents % 100;
  return short && rest === 0 ? `€${whole}` : `€${whole}.${String(rest).padStart(2, "0")}`;
};

export const dayWords = (count: number) => `${count} ${count === 1 ? "day" : "days"}`;
export const dueWords = (one: Invoice) => {
  if (one.step === 3) return `Paid ${one.when[3]}`;
  return one.days < 0 ? `${dayWords(-one.days)} late` : `Due in ${dayWords(one.days)}`;
};
export const number = (id: number) => `No. ${String(id).padStart(3, "0")}`;

export const reminder = (one: Invoice) =>
  `Hello ${one.client},\n\n${
    one.days < 0
      ? `Invoice ${one.id} of ${euros(one.sum)} was due ${dayWords(-one.days)} ago. Could you have a look this week?`
      : `A short note that invoice ${one.id} of ${euros(one.sum)} is due in ${dayWords(one.days)}.`
  }\n\nThank you, ${ME.split(" ")[0]}`;
