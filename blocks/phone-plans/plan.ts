/** The one plan: what can be set, what it costs, and what an amount of data is good for. */

export const DATA = [
  { gb: 2, pounds: 2 },
  { gb: 5, pounds: 4 },
  { gb: 10, pounds: 7 },
  { gb: 20, pounds: 10 },
  { gb: 40, pounds: 15 },
  { gb: 60, pounds: 19 },
  { gb: 100, pounds: 25 },
  { gb: 200, pounds: 35 },
];

/** Pounds a month for the first, second, third number and so on. */
export const NUMBERS = [8, 6, 5, 4, 4, 4];

export const COUNT = [
  "one number",
  "two numbers",
  "three numbers",
  "four numbers",
  "five numbers",
  "six numbers",
];

export const COUNTRIES = [
  { id: "fr", name: "France", pounds: 2 },
  { id: "de", name: "Germany", pounds: 2 },
  { id: "it", name: "Italy", pounds: 2 },
  { id: "pt", name: "Portugal", pounds: 2 },
  { id: "es", name: "Spain", pounds: 2 },
  { id: "jp", name: "Japan", pounds: 5 },
  { id: "tr", name: "Türkiye", pounds: 5 },
  { id: "us", name: "United States", pounds: 5 },
];

export type Plan = {
  /** Index into DATA. */
  data: number;
  numbers: number;
  countries: string[];
};

export const START: Plan = { data: 3, numbers: 2, countries: ["pt"] };

export function cost(plan: Plan) {
  const data = DATA[plan.data].pounds;
  const numbers = NUMBERS.slice(0, plan.numbers).reduce((sum, one) => sum + one, 0);
  const abroad = COUNTRIES.filter((one) => plan.countries.includes(one.id)).reduce(
    (sum, one) => sum + one.pounds,
    0,
  );
  return { data, numbers, abroad, total: data + numbers + abroad };
}

/** Pounds and pence only when there are pence. */
export const money = (value: number) =>
  `£${Number.isInteger(value) ? value.toLocaleString("en-GB") : value.toFixed(2)}`;

/** "nowhere else", two names at most, then a count. */
export function abroadWords(ids: string[]) {
  const names = COUNTRIES.filter((one) => ids.includes(one.id)).map((one) =>
    one.id === "us" ? "the USA" : one.name,
  );
  if (names.length === 0) return "nowhere else";
  if (names.length < 3) return names.join(" and ");
  return `${names.length} countries`;
}

/** Gigabytes an hour, rounded up. Real use depends on the app and its settings. */
export const USES = [
  { id: "films", name: "Films on the phone", gb: 1, most: 20, start: 2 },
  { id: "calls", name: "Video calls", gb: 1, most: 20, start: 1 },
  { id: "music", name: "Music", gb: 0.07, most: 40, start: 10 },
  { id: "maps", name: "Maps", gb: 0.01, most: 20, start: 3 },
] as const;

/** Messages, mail and reading, for a whole month. */
export const SMALL_THINGS = 2;

export type Week = Record<(typeof USES)[number]["id"], number>;

const WEEKS_IN_A_MONTH = 4.35;

export const monthOf = (week: Week) =>
  Math.ceil(
    USES.reduce((sum, use) => sum + use.gb * week[use.id], 0) * WEEKS_IN_A_MONTH + SMALL_THINGS,
  );

/** The smallest amount that covers it, or the largest there is. */
export function fitting(gb: number) {
  const index = DATA.findIndex((step) => step.gb >= gb);
  return index < 0 ? DATA.length - 1 : index;
}

/* ---------- switching ---------- */

/** Days a number can move on, and the last day to order for it. */
export const SWITCH_DAYS = [
  { id: "mon", day: "Monday 8 March", order: "Wednesday 3 March", card: "Friday 5 March" },
  { id: "tue", day: "Tuesday 9 March", order: "Thursday 4 March", card: "Saturday 6 March" },
  { id: "wed", day: "Wednesday 10 March", order: "Friday 5 March", card: "Monday 8 March" },
  { id: "thu", day: "Thursday 11 March", order: "Monday 8 March", card: "Wednesday 10 March" },
];

export type NumberAnswer = { kind: "yes" | "no" | "wrong"; text: string };

export function checkNumber(typed: string): NumberAnswer {
  const digits = typed.replace(/^\s*\+44/, "0").replace(/\D/g, "");
  if (digits.length !== 11 || !digits.startsWith("0"))
    return { kind: "wrong", text: "A number has eleven digits and starts with 0." };
  if (digits.startsWith("07"))
    return {
      kind: "yes",
      text: "A mobile number, so it can come along. Ask your network for the transfer code.",
    };
  return {
    kind: "no",
    text: "This is a landline. It stays where it is, and you get a new number from us.",
  };
}
