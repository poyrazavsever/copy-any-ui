/** One example month: money in on the first, eight bills, and what went out on every day. Whole pounds. */

export const DAYS = 30;
export const INCOME = 2340;

export const BILLS = [
  { day: 1, name: "Rent", amount: 780, home: true },
  { day: 3, name: "Electricity", amount: 64, home: true },
  { day: 5, name: "Phone", amount: 18, home: false },
  { day: 8, name: "Council tax", amount: 132, home: true },
  { day: 12, name: "Internet", amount: 29, home: true },
  { day: 15, name: "Gym", amount: 24, home: false },
  { day: 20, name: "Water", amount: 31, home: true },
  { day: 24, name: "Insurance", amount: 22, home: false },
];

const SPENT = [
  22, 38, 0, 45, 61, 18, 27, 34, 12, 0, 88, 41, 15, 36, 29, 64, 21, 9, 47, 33, 72, 19, 0, 54, 38,
  26, 95, 42, 31, 31,
];

const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

/** The evening of a day: what is in the account, what is promised, and what is really left. */
export function evening(day: number) {
  const paid = BILLS.filter((b) => b.day <= day);
  const coming = BILLS.filter((b) => b.day > day);
  const spent = sum(SPENT.slice(0, day));
  const balance = INCOME - sum(paid.map((b) => b.amount)) - spent;
  const promised = sum(coming.map((b) => b.amount));
  const left = balance - promised;
  const days = DAYS - day;
  return {
    balance,
    promised,
    left,
    days,
    paid: paid.length,
    /** Rounded down to the penny, so it never promises too much. */
    perDay: days ? Math.floor((left / days) * 100) / 100 : 0,
  };
}

/** The bills a home shares. */
export const HOME = sum(BILLS.filter((b) => b.home).map((b) => b.amount));

export const pounds = (v: number) =>
  `£${v.toLocaleString("en-GB", {
    minimumFractionDigits: v % 1 ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
