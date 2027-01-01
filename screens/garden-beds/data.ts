import { inMonths, neighbours, type VegId, veg } from "./vegetables";

export const MONTHS = [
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
/** Sunday 12 July 2026, and the day of the year it is. */
export const TODAY = { month: 7, day: 193 };
/** Every bed is the same size, in centimetres. Rows run across the short side. */
export const BED = { wide: 120, long: 150 };

export type Row = {
  id: number;
  veg: VegId;
  /** Weeks since it was sown or planted. */
  age: number;
  /** Days since you watered it. */
  dry: number;
  grams: number;
  note: string;
};

const row = (id: number, kind: VegId, age: number, dry: number, grams = 0, note = ""): Row => ({
  id,
  veg: kind,
  age,
  dry,
  grams,
  note,
});

/** Sample garden: three beds, each a list of rows from top to bottom. */
export const BEDS: Row[][] = [
  [
    row(1, "carrot", 13, 3, 0, "Thinned out on 3 May."),
    row(2, "onion", 16, 6, 0, "Leaves start to bend."),
    row(3, "beet", 13, 2, 750, "Pulled the first small ones, sweet already."),
    row(4, "lettuce", 7, 1, 600),
  ],
  [
    row(5, "pea", 15, 2, 1750, "Nearly over. Cut them, leave the roots."),
    row(6, "radish", 3, 1),
    row(7, "kale", 6, 3, 0, "Net against the white butterflies."),
  ],
  [row(8, "courgette", 8, 1, 1250, "Pick them small."), row(9, "bean", 7, 2)],
];

export const freeIn = (rows: Row[]) =>
  BED.long - rows.reduce((sum, one) => sum + veg(one.veg).row, 0);

/** The day a row was sown, counted back from today. */
export const sownOn = (age: number) => dateOf(TODAY.day - age * 7);
export const readyOn = (one: Row) => dateOf(TODAY.day + (veg(one.veg).weeks - one.age) * 7);
function dateOf(day: number) {
  const date = new Date(Date.UTC(2026, 0, day));
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`;
}

export type Word = { text: string; bad: boolean };

/** What there is to say about a bed: first what is wrong, then what goes well. */
export function wordsFor(rows: Row[]): Word {
  const pairs = rows.slice(1).map((one, index) => [rows[index]?.veg ?? one.veg, one.veg] as const);
  const find = (kind: "good" | "bad") => pairs.findLast(([a, b]) => neighbours(a, b) === kind);
  const bad = find("bad");
  if (bad) {
    const [a, b] = bad;
    return { text: `${veg(a).many} and ${low(b)} hold each other back.`, bad: true };
  }
  const good = find("good");
  if (good) return { text: `${veg(good[0]).many} and ${low(good[1])} get on well.`, bad: false };
  return {
    text: rows.length > 1 ? "These neighbours do no harm." : "Room for neighbours.",
    bad: false,
  };
}

/** Why a row can't or shouldn't go in now; nothing when all is well. */
export function doubt(rows: Row[], id: VegId): Word | undefined {
  const one = veg(id);
  const free = freeIn(rows);
  if (one.row > free)
    return { text: `A row of ${low(id)} needs ${one.row} cm, ${free} cm are free.`, bad: true };
  if (inMonths(one.sow, TODAY.month) || inMonths(one.plant, TODAY.month)) return undefined;
  const [first = 1, last = 1] = one.sow ?? one.plant ?? [];
  return {
    text: `Late for ${low(id)}. Best from ${MONTHS[first - 1]} to ${MONTHS[last - 1]}.`,
    bad: true,
  };
}

export const low = (id: VegId) => veg(id).many.toLowerCase();
export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(2).replace(/0$/, "")} kg`;
