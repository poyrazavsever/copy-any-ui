/** Days are counted through 2027: 0 is Friday 1 January, 364 is 31 December. */
const MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const monthNames = [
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
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const YEAR = 365;

export const at = (day: number, month: number) =>
  MONTHS.slice(0, month - 1).reduce((a, b) => a + b, 0) + day - 1;
export const split = (d: number) => {
  let month = 0;
  let left = d;
  while (month < 11 && left >= MONTHS[month]) left -= MONTHS[month++];
  return { day: left + 1, month };
};
/** 0 is Monday. */
export const weekday = (d: number) => (d + 4) % 7;
export const dayText = (d: number) => `${split(d).day} ${monthNames[split(d).month]}`;
export const longDay = (d: number) => `${WEEKDAYS[weekday(d)]} ${dayText(d)}`;
export const rangeText = (from: number, to: number) =>
  from === to
    ? dayText(from)
    : split(from).month === split(to).month
      ? `${split(from).day} to ${dayText(to)}`
      : `${dayText(from)} to ${dayText(to)}`;

export const TODAY = at(4, 5);

/** Bank holidays in England, 2027. */
export const bankHolidays = new Map([
  [at(1, 1), "New Year's Day"],
  [at(26, 3), "Good Friday"],
  [at(29, 3), "Easter Monday"],
  [at(3, 5), "Early May bank holiday"],
  [at(31, 5), "Spring bank holiday"],
  [at(30, 8), "Summer bank holiday"],
  [at(27, 12), "Christmas Day, moved"],
  [at(28, 12), "Boxing Day, moved"],
]);
export const isWork = (d: number) => weekday(d) < 5 && !bankHolidays.has(d);
export const range = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
export const workDays = (from: number, to: number) => range(from, to).filter(isWork).length;

export const teams = ["Press", "Bindery", "Studio"] as const;
export type Team = (typeof teams)[number];
export type Person = { id: string; name: string; team: Team; allowance: number };

export const ME = "elif";
export const LEAD = "Henrike";
/** More than this many of one team away on the same day gives a warning. */
export const MOST_AWAY = 3;

export const people: Person[] = [
  { id: "elif", name: "Elif Aydın", team: "Press", allowance: 25 },
  { id: "bastian", name: "Bastian Krause", team: "Press", allowance: 25 },
  { id: "nkechi", name: "Nkechi Umeh", team: "Press", allowance: 25 },
  { id: "pavel", name: "Pavel Dvořák", team: "Press", allowance: 25 },
  { id: "soledad", name: "Soledad Ruiz", team: "Press", allowance: 25 },
  { id: "hamza", name: "Hamza Qureshi", team: "Press", allowance: 25 },
  { id: "tove", name: "Tove Lindgren", team: "Bindery", allowance: 25 },
  { id: "arjun", name: "Arjun Mehta", team: "Bindery", allowance: 25 },
  { id: "ginevra", name: "Ginevra Conti", team: "Bindery", allowance: 25 },
  { id: "desmond", name: "Desmond Clarke", team: "Bindery", allowance: 25 },
  { id: "meilin", name: "Mei-Lin Chow", team: "Studio", allowance: 25 },
  { id: "ruairi", name: "Ruairí Byrne", team: "Studio", allowance: 25 },
];
export const person = (id: string) => people.find((p) => p.id === id) as Person;
export const firstName = (id: string) => person(id).name.split(" ")[0];

export const kinds = {
  holiday: "Holiday",
  sick: "Sick",
  training: "Training",
  parental: "Parental",
} as const;
export type Kind = keyof typeof kinds;

export type Leave = {
  id: string;
  who: string;
  kind: Kind;
  from: number;
  to: number;
  state: "asked" | "approved";
};

const leave = (
  id: string,
  who: string,
  kind: Kind,
  from: [number, number],
  to: [number, number],
  state: Leave["state"] = "approved",
): Leave => ({ id, who, kind, from: at(...from), to: at(...to), state });

export const leaves: Leave[] = [
  leave("l1", "elif", "holiday", [15, 2], [19, 2]),
  leave("l2", "elif", "holiday", [9, 8], [20, 8]),
  leave("l3", "bastian", "holiday", [22, 2], [26, 2]),
  leave("l4", "bastian", "holiday", [10, 5], [14, 5]),
  leave("l5", "bastian", "holiday", [12, 7], [23, 7]),
  leave("l6", "nkechi", "parental", [12, 4], [28, 5]),
  leave("l7", "nkechi", "holiday", [7, 6], [11, 6]),
  leave("l8", "pavel", "holiday", [30, 3], [1, 4]),
  leave("l9", "pavel", "training", [18, 5], [20, 5]),
  leave("l10", "pavel", "holiday", [2, 8], [13, 8]),
  leave("l11", "soledad", "holiday", [22, 3], [25, 3]),
  leave("l12", "soledad", "holiday", [17, 5], [21, 5], "asked"),
  leave("l13", "hamza", "sick", [8, 3], [10, 3]),
  leave("l14", "hamza", "holiday", [20, 5], [28, 5]),
  leave("l15", "tove", "sick", [29, 4], [5, 5]),
  leave("l16", "tove", "holiday", [28, 6], [9, 7]),
  leave("l17", "arjun", "holiday", [24, 5], [4, 6]),
  leave("l18", "ginevra", "holiday", [4, 1], [8, 1]),
  leave("l19", "ginevra", "holiday", [10, 5], [12, 5], "asked"),
  leave("l20", "desmond", "training", [6, 5], [7, 5]),
  leave("l21", "desmond", "holiday", [16, 8], [27, 8]),
  leave("l22", "meilin", "holiday", [26, 4], [30, 4]),
  leave("l23", "meilin", "holiday", [20, 9], [1, 10]),
  leave("l24", "ruairi", "holiday", [18, 1], [22, 1]),
  leave("l25", "ruairi", "training", [1, 6], [3, 6], "asked"),
];

/** Days of holiday a person has taken or been given, and days still waiting for an answer. */
export const balanceOf = (who: string, all: Leave[]) => {
  const sum = (state: Leave["state"]) =>
    all
      .filter((l) => l.who === who && l.kind === "holiday" && l.state === state)
      .reduce((a, l) => a + workDays(l.from, l.to), 0);
  return { used: sum("approved"), asked: sum("asked") };
};

/** The first day on which too many of a team would be away, if this leave were given. */
export const crowded = (who: string, from: number, to: number, all: Leave[]) => {
  const { team } = person(who);
  for (const d of range(from, to).filter(isWork)) {
    const away = new Set(
      all
        .filter((l) => l.state === "approved" && l.from <= d && l.to >= d)
        .map((l) => l.who)
        .filter((id) => person(id).team === team),
    ).add(who).size;
    if (away > MOST_AWAY) return { day: d, away, team };
  }
  return null;
};
