/* Every figure in the section comes from this table. Change it here and nowhere else. */

export type Year = {
  year: number;
  /** Homes financed in the calendar year. */
  homes: number;
  /** Lent for those homes, in millions of pounds. */
  lent: number;
  /** How many of those homes went to people buying their first one. */
  firstTime: number;
  /** Members on 31 December. */
  members: number;
};

export const YEARS: Year[] = [
  { year: 2014, homes: 498, lent: 46.8, firstTime: 231, members: 18240 },
  { year: 2015, homes: 561, lent: 54.4, firstTime: 264, members: 19105 },
  { year: 2016, homes: 642, lent: 65.5, firstTime: 308, members: 20360 },
  { year: 2017, homes: 718, lent: 76.8, firstTime: 352, members: 21790 },
  { year: 2018, homes: 803, lent: 89.9, firstTime: 401, members: 23415 },
  { year: 2019, homes: 886, lent: 102.8, firstTime: 452, members: 24980 },
  { year: 2020, homes: 731, lent: 87, firstTime: 358, members: 25870 },
  { year: 2021, homes: 968, lent: 122, firstTime: 497, members: 27640 },
  { year: 2022, homes: 1047, lent: 139.3, firstTime: 541, members: 29205 },
  { year: 2023, homes: 934, lent: 125.2, firstTime: 489, members: 30110 },
  { year: 2024, homes: 1138, lent: 156, firstTime: 608, members: 32480 },
  { year: 2025, homes: 1296, lent: 182.7, firstTime: 702, members: 35060 },
];

export const LAST = YEARS.length - 1;
export const MOST_HOMES = Math.max(...YEARS.map((y) => y.homes));

export const whole = (n: number) => n.toLocaleString("en-GB");
export const millions = (n: number) =>
  n.toLocaleString("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** Lent divided by homes, to the nearest hundred pounds. */
export const averageLoan = (lent: number, homes: number) =>
  Math.round((lent * 1_000_000) / homes / 100) * 100;

export const sum = (pick: (y: Year) => number) => YEARS.reduce((total, y) => total + pick(y), 0);

export function change(index: number) {
  const before = YEARS[index - 1];
  if (!before) return "The first year in our table";
  const diff = YEARS[index].homes - before.homes;
  return `${whole(Math.abs(diff))} ${diff < 0 ? "fewer" : "more"} than in ${before.year}`;
}
