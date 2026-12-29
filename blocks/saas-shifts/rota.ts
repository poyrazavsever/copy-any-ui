/** One cafe week, Monday 12 to Sunday 18 April 2027, and the rules that check it. */

export type Kind = "bake" | "open" | "lunch" | "close";
export type Person = {
  id: string;
  name: string;
  /** Pounds an hour. */
  wage: number;
  /** Days off, 0 is Monday. */
  holiday: number[];
};
export type Shift = { id: string; kind: Kind; day: number; who: string | null };
export type Issue = {
  key: string;
  type: "nobody" | "holiday" | "rest" | "overlap" | "long";
  day: number;
  ids: string[];
  text: string;
  short: string;
};

export const KINDS: Record<Kind, { name: string; from: number; to: number }> = {
  bake: { name: "Bake", from: 5, to: 10 },
  open: { name: "Open", from: 7, to: 14 },
  lunch: { name: "Lunch", from: 11, to: 15 },
  close: { name: "Close", from: 14, to: 21 },
};

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export const FIRST_DATE = 12;
export const REST = 11;
export const PER_CELL = 2;

export const PEOPLE: Person[] = [
  { id: "marta", name: "Marta", wage: 17, holiday: [] },
  { id: "dev", name: "Dev", wage: 14, holiday: [] },
  { id: "ines", name: "Ines", wage: 15, holiday: [4, 5, 6] },
  { id: "kofi", name: "Kofi", wage: 16, holiday: [] },
  { id: "wren", name: "Wren", wage: 14, holiday: [] },
];

const WEEK: [Kind, (string | null)[]][] = [
  ["bake", ["", "kofi", "kofi", "ines", "kofi", "kofi", "kofi"]],
  ["open", ["ines", "ines", "ines", "marta", "marta", "marta", null]],
  ["lunch", ["", "", "marta", "", "dev", "", "dev"]],
  ["close", ["dev", "dev", "wren", "wren", "wren", "dev", "wren"]],
];

export const START: Shift[] = DAYS.flatMap((_, day) =>
  WEEK.flatMap(([kind, who]) =>
    who[day] === "" ? [] : [{ id: `${kind}-${day}`, kind, day, who: who[day] }],
  ),
);

export const hoursOf = (s: Shift) => KINDS[s.kind].to - KINDS[s.kind].from;
export const nameOf = (id: string | null) => PEOPLE.find((p) => p.id === id)?.name ?? "Nobody";
export const wageOf = (id: string | null) => PEOPLE.find((p) => p.id === id)?.wage ?? 0;
export const span = (k: Kind) => `${KINDS[k].from}–${KINDS[k].to}`;
export const pounds = (n: number) => `£${n.toLocaleString("en-GB")}`;

export function totals(list: Shift[]) {
  const taken = list.filter((s) => s.who);
  return {
    hours: taken.reduce((n, s) => n + hoursOf(s), 0),
    cost: taken.reduce((n, s) => n + hoursOf(s) * wageOf(s.who), 0),
  };
}

export const inCell = (list: Shift[], who: string | null, day: number) =>
  list
    .filter((s) => s.who === who && s.day === day)
    .sort((a, b) => KINDS[a.kind].from - KINDS[b.kind].from);

export const place = (list: Shift[], id: string, who: string | null, day: number) =>
  list.map((s) => (s.id === id ? { ...s, who, day } : s));

const VERB: Record<Kind, string> = {
  bake: "bakes",
  open: "opens",
  lunch: "does lunch",
  close: "closes",
};

export function check(list: Shift[]): Issue[] {
  const out: Issue[] = [];
  DAYS.forEach((dayName, day) => {
    for (const s of inCell(list, null, day)) {
      out.push({
        key: `nobody-${s.id}`,
        type: "nobody",
        day,
        ids: [s.id],
        text: `Nobody ${VERB[s.kind]} on ${dayName} yet.`,
        short: "Nobody yet",
      });
    }
    for (const kind of ["open", "close"] as const) {
      if (!list.some((s) => s.day === day && s.kind === kind)) {
        out.push({
          key: `gap-${kind}-${day}`,
          type: "nobody",
          day,
          ids: [],
          text: `Nobody ${VERB[kind]} on ${dayName} now.`,
          short: "Nobody",
        });
      }
    }
  });
  for (const p of PEOPLE) {
    DAYS.forEach((dayName, day) => {
      const today = inCell(list, p.id, day);
      if (!today.length) return;
      const from = KINDS[today[0].kind].from;
      const to = Math.max(...today.map((s) => KINDS[s.kind].to));
      const ids = today.map((s) => s.id);
      if (p.holiday.includes(day)) {
        out.push({
          key: `holiday-${p.id}-${day}`,
          type: "holiday",
          day,
          ids,
          text: `${p.name} is on holiday from Friday to Sunday.`,
          short: "On holiday",
        });
      }
      const before = day > 0 ? inCell(list, p.id, day - 1) : [];
      if (before.length) {
        const last = before.reduce((a, b) => (KINDS[b.kind].to > KINDS[a.kind].to ? b : a));
        const end = KINDS[last.kind].to;
        const rest = 24 - end + from;
        if (rest < REST) {
          out.push({
            key: `rest-${p.id}-${day}`,
            type: "rest",
            day,
            ids: [last.id, today[0].id],
            text: `${p.name} finishes ${DAYS[day - 1]} at ${end}:00 and starts ${dayName} at ${from}:00. That is ${rest} hours of rest, not ${REST}.`,
            short: `Only ${rest} hours of rest before ${dayName}`,
          });
        }
      }
      const clash = today.some((s, i) => i > 0 && KINDS[s.kind].from < KINDS[today[i - 1].kind].to);
      if (clash) {
        out.push({
          key: `overlap-${p.id}-${day}`,
          type: "overlap",
          day,
          ids,
          text: `${p.name} has ${today.map((s) => KINDS[s.kind].name).join(" and ")} on ${dayName}, and they overlap.`,
          short: "Already working then",
        });
      }
      if (to - from > 24 - REST) {
        out.push({
          key: `long-${p.id}-${day}`,
          type: "long",
          day,
          ids,
          text: `${p.name} would be in from ${from}:00 to ${to}:00 on ${dayName}. That is a ${to - from}-hour day.`,
          short: `Would make a ${to - from}-hour day`,
        });
      }
    });
  }
  return out;
}

/** What goes wrong if this person takes this shift. */
export const problems = (list: Shift[], id: string, who: string | null, day: number) =>
  check(place(list, id, who, day)).filter((i) => i.type !== "nobody" && i.ids.includes(id));
