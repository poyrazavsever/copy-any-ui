/** Everything about money is counted in pence, everything about time in whole days. */

const DAY = 86_400_000;
/** The page plays on one fixed day, Monday 1 March 2027. */
export const TODAY = Date.UTC(2027, 2, 1);

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const addDays = (from: number, days: number) => from + days * DAY;
export const daysBetween = (from: number, to: number) => Math.round((to - from) / DAY);

export function longDate(time: number) {
  const d = new Date(time);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
}

export function shortDate(time: number) {
  const d = new Date(time);
  return `${DAYS[d.getUTCDay()]?.slice(0, 3)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]?.slice(0, 3)}`;
}

export function pounds(pence: number) {
  const whole = Math.floor(pence / 100)
    .toString()
    .replace(/\B(?=(\d{3})+$)/g, ",");
  return `£${whole}.${String(pence % 100).padStart(2, "0")}`;
}

/** "1,240.5" becomes 124050. Only text that passed AMOUNT gets here. */
export function toPence(text: string) {
  const [whole = "", part = ""] = text.replace(/,/g, "").split(".");
  return Number(whole || 0) * 100 + Number(part.padEnd(2, "0"));
}

/** What an amount field accepts while somebody types. */
export const AMOUNT = /^\d{0,5}(\.\d{0,2})?$/;

export function totals(amounts: string[], rate: number) {
  const net = amounts.reduce((sum, a) => sum + toPence(a), 0);
  const vat = Math.round((net * rate) / 100);
  return { net, vat, total: net + vat };
}

export type Status = "sent" | "opened" | "paid";
export type Sent = {
  no: number;
  client: string;
  due: number;
  total: number;
  status: Status;
  paidOn?: number;
};

export const LIST: Sent[] = [
  {
    no: 41,
    client: "Larkrise Nursery",
    due: Date.UTC(2027, 2, 11),
    total: 31200,
    status: "opened",
  },
  {
    no: 40,
    client: "Dock Nine Climbing",
    due: Date.UTC(2027, 2, 2),
    total: 86400,
    status: "opened",
  },
  {
    no: 39,
    client: "Pell & Daughter",
    due: Date.UTC(2027, 1, 22),
    total: 15000,
    status: "paid",
    paidOn: Date.UTC(2027, 1, 23),
  },
];

export type Draft = {
  client: string;
  lines: { id: string; text: string; amount: string }[];
  rate: number;
  terms: number;
};

const draft = (client: string, a: [string, string], b: [string, string], terms: number): Draft => ({
  client,
  lines: [
    { id: "first", text: a[0], amount: a[1] },
    { id: "second", text: b[0], amount: b[1] },
  ],
  rate: 20,
  terms,
});

/** The sheet on the desk, and the ones that follow after each Send. */
export const DRAFTS: Draft[] = [
  draft(
    "Fernhill Bike Works",
    ["Shopfront lettering", "640.00"],
    ["House number in gold leaf", "95.00"],
    14,
  ),
  draft(
    "Olive Court Hotel",
    ["Room numbers, 24 doors", "576.00"],
    ["Fitting, half a day", "120.00"],
    30,
  ),
  draft("Cove Road Surgery", ["Waiting room sign", "310.00"], ["Delivery", "18.00"], 7),
];

export type Late = {
  no: number;
  client: string;
  due: number;
  total: number;
  subject: string;
  hello: string;
  ask: string;
  bye: string;
};

export const LATE: Late[] = [
  {
    no: 31,
    client: "Grover Estates",
    due: Date.UTC(2027, 0, 27),
    total: 124000,
    subject: "Invoice 0031 is still open",
    hello: "Dear Grover Estates,",
    ask: "Please pay it by Monday 8 March, or call me this week if something about the work is wrong.",
    bye: "Mara Quill",
  },
  {
    no: 34,
    client: "Salt Lane Studios",
    due: Date.UTC(2027, 1, 12),
    total: 39600,
    subject: "When will invoice 0034 be paid?",
    hello: "Hello Sam,",
    ask: "Could you tell me which day it will go out?",
    bye: "Thank you, Mara",
  },
  {
    no: 36,
    client: "Tidewell Café",
    due: Date.UTC(2027, 1, 19),
    total: 21000,
    subject: "A small nudge about invoice 0036",
    hello: "Hello Jo,",
    ask: "It may just have slipped by. The bank details are on the invoice.",
    bye: "Thanks, Mara",
  },
];

export type Payment = { id: string; line: string; note: string; amount: number; no: number };

/** The same three clients, seen from the bank the next morning. */
export const PAYMENTS: Payment[] = [
  { id: "lane", line: "S LANE STUDIOS", note: "No reference", amount: 39600, no: 34 },
  { id: "tidewell", line: "J TIDEWELL", note: "Ref: signs", amount: 20000, no: 36 },
  { id: "grover", line: "GROVER EST LTD", note: "Ref: 0031", amount: 124000, no: 31 },
];

export const invoiceNo = (no: number) => String(no).padStart(4, "0");
