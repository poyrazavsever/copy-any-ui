/** One pay run in pence. The rates are examples, not advice: put your own in RATES. */

export const RATES = { free: 105000, tax: 0.2, insurance: 0.08, pension: 0.05 };

export type Slip = {
  gross: number;
  tax: number;
  insurance: number;
  pension: number;
  net: number;
};
export const slip = (gross: number): Slip => {
  const above = Math.max(0, gross - RATES.free);
  const tax = Math.round(above * RATES.tax);
  const insurance = Math.round(above * RATES.insurance);
  const pension = Math.round(gross * RATES.pension);
  return { gross, tax, insurance, pension, net: gross - tax - insurance - pension };
};

export type Change = {
  short: string;
  why: string;
  /** What the money is made of: label, last month, this month. */
  rows: { label: string; last: string; now: string }[];
};
export type Person = {
  id: string;
  name: string;
  role: string;
  last: number;
  gross: number;
  change?: Change;
};

export const PEOPLE: Person[] = [
  { id: "anouk", name: "Anouk Verbeek", role: "Shop manager", last: 340000, gross: 340000 },
  { id: "rafael", name: "Rafael Duarte", role: "Buyer", last: 272000, gross: 272000 },
  {
    id: "yuto",
    name: "Yuto Tanabe",
    role: "Workshop",
    last: 220400,
    gross: 243600,
    change: {
      short: "16 more hours",
      why: "Two extra Saturdays, 8 and 22 May, both signed off by Anouk.",
      rows: [
        { label: "Hours", last: "152", now: "168" },
        { label: "Each hour", last: "£14.50", now: "£14.50" },
      ],
    },
  },
  { id: "siobhan", name: "Siobhán Kerr", role: "Accounts", last: 238000, gross: 238000 },
  {
    id: "leila",
    name: "Leila Haddad",
    role: "Web shop",
    last: 265000,
    gross: 280000,
    change: {
      short: "A raise",
      why: "£150 more a month from 1 May. The letter is in her folder.",
      rows: [{ label: "Monthly salary", last: "£2,650.00", now: "£2,800.00" }],
    },
  },
  { id: "piotr", name: "Piotr Zielak", role: "Deliveries", last: 196000, gross: 196000 },
  {
    id: "callum",
    name: "Callum Reid",
    role: "Shop floor",
    last: 231000,
    gross: 198000,
    change: {
      short: "3 days unpaid",
      why: "Leave from 11 to 13 May. May has 21 working days, so a day is £110.00.",
      rows: [
        { label: "Monthly salary", last: "£2,310.00", now: "£2,310.00" },
        { label: "Unpaid leave", last: "none", now: "3 × £110.00" },
      ],
    },
  },
  { id: "amara", name: "Amara Nwosu", role: "Weekends", last: 142000, gross: 142000 },
];

export const FLAGGED = PEOPLE.filter((p) => p.change);
export const sumOf = (key: keyof Slip, people = PEOPLE) =>
  people.reduce((sum, p) => sum + slip(p.gross)[key], 0);

export const money = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const plain = (pence: number) => (pence / 100).toFixed(2);

/* Pay dates in 2027, with the bank holidays of England and Wales. */
const HOLIDAYS: Record<string, string> = {
  "0-1": "New Year's Day",
  "2-26": "Good Friday",
  "2-29": "Easter Monday",
  "4-3": "the May holiday",
  "4-31": "the spring holiday",
  "7-30": "the summer holiday",
  "11-27": "the Christmas holiday",
  "11-28": "the Boxing Day holiday",
};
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
const LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
/** 1 January 2027 is a Friday. 0 is Sunday. */
const weekday = (m: number, d: number) =>
  (5 + LENGTHS.slice(0, m).reduce((a, b) => a + b, 0) + d - 1) % 7;

export type Rule = "friday" | "25" | "last";
export const RULES: { id: Rule; name: string }[] = [
  { id: "friday", name: "Last Friday" },
  { id: "25", name: "The 25th" },
  { id: "last", name: "Last working day" },
];
export type PayDate = { month: string; date: number; day: string; moved: string };
export const payDates = (rule: Rule): PayDate[] =>
  LENGTHS.map((length, m) => {
    let date = rule === "25" ? 25 : length;
    if (rule === "friday") while (weekday(m, date) !== 5) date--;
    const wanted = date;
    let why = "";
    for (;;) {
      const w = weekday(m, date);
      const holiday = HOLIDAYS[`${m}-${date}`];
      if (w !== 0 && w !== 6 && !holiday) break;
      if (!why) why = holiday ?? LONG[w];
      date--;
    }
    return {
      month: MONTHS[m],
      date,
      day: LONG[weekday(m, date)],
      moved:
        wanted === date || rule === "last"
          ? ""
          : `${wanted} is ${why.startsWith("the ") || holidayName(why) ? why : `a ${why}`}`,
    };
  });
const holidayName = (s: string) => Object.values(HOLIDAYS).includes(s);

/* Prices */
export const BASE = 12;
export const FIRST = 4;
export const AFTER = 3;
export const STEP = 20;
export const monthly = (people: number) =>
  BASE + Math.min(people, STEP) * FIRST + Math.max(0, people - STEP) * AFTER;
