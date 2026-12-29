/** Everything the page counts with: prices, the sample month, the example year. */

export const TRADES = [
  { id: "shop", label: "Shop", line: "Yearly accounts, shop", yearly: 45 },
  { id: "cafe", label: "Café", line: "Yearly accounts, café", yearly: 52 },
  { id: "trade", label: "Trade", line: "Yearly accounts, trade", yearly: 38 },
  { id: "freelancer", label: "Freelancer", line: "Yearly accounts, freelancer", yearly: 29 },
] as const;

export type TradeId = (typeof TRADES)[number]["id"];
export type Answers = { trade: TradeId; receipts: number; staff: number };

export const START: Answers = { trade: "shop", receipts: 60, staff: 2 };
export const MAX_STAFF = 12;

const SALES_TAX = 12;
const PENCE_PER_RECEIPT = 40;
const PAYSLIP = 9;

/** The monthly fee, always in whole pounds because receipts are counted in tens. */
export function fee({ trade, receipts, staff }: Answers) {
  const kind = TRADES.find((t) => t.id === trade) ?? TRADES[0];
  const sorting = (receipts * PENCE_PER_RECEIPT) / 100;
  const payslips = staff * PAYSLIP;
  return {
    kind,
    lines: [
      { id: "accounts", label: kind.line, price: kind.yearly },
      { id: "sales", label: "Sales tax returns", price: SALES_TAX },
      { id: "receipts", label: `${receipts} receipts at 40p`, price: sorting },
    ],
    payslips,
    total: kind.yearly + SALES_TAX + sorting + payslips,
  };
}

export const people = (n: number) => (n === 1 ? "1 person" : `${n} people`);
export const money = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2 })}`;

export const FOLDERS = [
  { id: "stock", name: "Stock" },
  { id: "bills", name: "Rent and bills" },
  { id: "travel", name: "Travel" },
  { id: "tools", name: "Tools" },
  { id: "ask", name: "Ask you" },
] as const;

export type FolderId = (typeof FOLDERS)[number]["id"];

export type Receipt = {
  id: string;
  from: string;
  /** In pence. */
  amount: number;
  folder: FolderId;
  note?: string;
  /** Where it sticks out of the box: percent from the left, rem from the rim, degrees. */
  x: number;
  up: number;
  turn: number;
};

/** Listed from the back of the box to the front; the front one leaves first. */
export const RECEIPTS: Receipt[] = [
  { id: "rent", from: "Rent", amount: 64000, folder: "bills", x: 30, up: 8.6, turn: -5 },
  { id: "eggs", from: "Eggs", amount: 3150, folder: "stock", x: 52, up: 8.9, turn: 8 },
  { id: "shelf", from: "Shelf", amount: 8900, folder: "tools", x: 9, up: 7.4, turn: -17 },
  { id: "fuel", from: "Van fuel", amount: 5270, folder: "travel", x: 70, up: 7.3, turn: 19 },
  {
    id: "dinner",
    from: "Dinner",
    amount: 4120,
    folder: "ask",
    note: "Dinner for two. Work, or a birthday?",
    x: 41,
    up: 7.2,
    turn: -11,
  },
  { id: "dairy", from: "Dairy", amount: 6415, folder: "stock", x: 20, up: 6.3, turn: 7 },
  { id: "power", from: "Electricity", amount: 11832, folder: "bills", x: 58, up: 6.2, turn: -4 },
  { id: "train", from: "Train", amount: 2360, folder: "travel", x: 3, up: 4.9, turn: -26 },
  { id: "bulbs", from: "Light bulbs", amount: 998, folder: "tools", x: 74, up: 4.8, turn: 27 },
  { id: "bags", from: "Paper bags", amount: 1890, folder: "stock", x: 34, up: 4.9, turn: 13 },
  { id: "phone", from: "Phone", amount: 2400, folder: "bills", x: 13, up: 3.7, turn: -9 },
  {
    id: "faded",
    from: "?",
    amount: 1500,
    folder: "ask",
    note: "Too faded to read. Do you remember?",
    x: 64,
    up: 3.7,
    turn: 10,
  },
  { id: "park", from: "Parking", amount: 450, folder: "travel", x: 48, up: 3.1, turn: -14 },
  { id: "rolls", from: "Till rolls", amount: 1275, folder: "tools", x: 25, up: 2.6, turn: 5 },
  { id: "whole", from: "Wholesaler", amount: 21240, folder: "stock", x: 40, up: 2.1, turn: -3 },
];

const MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** Day of the year, 1 to 365, for a month counted from 0. */
export const dayOf = (month: number, date: number) =>
  MONTH_DAYS.slice(0, month).reduce((sum, d) => sum + d, 0) + date;

export function dateOf(day: number) {
  let rest = day;
  let month = 0;
  while (rest > MONTH_DAYS[month]) {
    rest -= MONTH_DAYS[month];
    month++;
  }
  return `${rest} ${MONTHS[month]}`;
}

/** Percent of the year gone by the end of this day. */
export const share = (day: number) => (day / 365) * 100;

/** We ask this many days before a deadline, and show a draft this many days before it. */
export const ASK = 21;
export const DRAFT = 7;

export const YEAR = [
  {
    id: "sales",
    name: "Sales tax",
    what: "sales tax return",
    due: [dayOf(1, 28), dayOf(4, 31), dayOf(7, 31), dayOf(10, 30)],
  },
  { id: "accounts", name: "Accounts", what: "yearly accounts", due: [dayOf(5, 30)] },
  { id: "return", name: "Tax return", what: "yearly tax return", due: [dayOf(9, 31)] },
];
