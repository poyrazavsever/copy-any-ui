/** Every price on the page comes from this table. Money is in pounds. */
export type PassId = "book" | "monthly" | "yearly";
export type Rate = "full" | "student" | "offpeak";

export const passes: { id: PassId; name: string }[] = [
  { id: "book", name: "Book of ten" },
  { id: "monthly", name: "Monthly" },
  { id: "yearly", name: "Yearly" },
];

export const rates: { id: Rate; name: string; note: string }[] = [
  { id: "full", name: "Everyone", note: "Any day, any hour we are open." },
  { id: "student", name: "Student", note: "Any day, with a student card for this year." },
  { id: "offpeak", name: "Off-peak", note: "Monday to Friday, 10:00 to 16:00." },
];

/** book: ten visits. month: two visits a week included. extra: one visit more. year: paid at once. */
export const table: Record<Rate, { book: number; month: number; extra: number; year: number }> = {
  full: { book: 90, month: 58, extra: 6, year: 828 },
  student: { book: 75, month: 44, extra: 4.5, year: 636 },
  offpeak: { book: 60, month: 36, extra: 3, year: 516 },
};

export const included = 2;
export const mostTimes = 5;
export const times = ["once", "twice", "three times", "four times", "five times"];

/** What each pass costs in an average month, 52 weeks shared over 12 months. */
export function monthly(rate: Rate, visits: number): Record<PassId, number> {
  const t = table[rate];
  const perMonth = (each: number, count: number) => Math.round((each * count * 5200) / 12) / 100;
  return {
    book: perMonth(t.book / 10, visits),
    monthly: t.month + perMonth(t.extra, Math.max(0, visits - included)),
    yearly: t.year / 12,
  };
}

/** The tallest column: a book every two weeks at the full price. */
export const tallest = monthly("full", mostTimes).book;

export function cheapest(rate: Rate, visits: number): PassId {
  const sums = monthly(rate, visits);
  return passes.reduce((best, p) => (sums[p.id] < sums[best] ? p.id : best), "book" as PassId);
}

/** Leaving a yearly pass early: the months used are charged at the monthly price. */
export function refund(rate: Rate, months: number) {
  const { year, month } = table[rate];
  return { paid: year, used: months * month, back: year - months * month };
}

export const pounds = (n: number) =>
  `£${n.toLocaleString("en-GB", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
