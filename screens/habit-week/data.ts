import { colors } from "./theme";

/** One letter per day: x done, o missed, - not planned, . still to come. */
export type Mark = "x" | "o" | "-" | ".";

export type Habit = {
  id: string;
  name: string;
  when: string;
  color: string;
  /** Twelve weeks from Monday to Sunday, the oldest first. Today is `o` until it is done. */
  days: string;
};

/** The app opens on Friday 26 March; the twelve weeks begin on Monday 4 January. */
export const TODAY = 4;
export const WEEKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
export const NOW = (WEEKS.length - 1) * 7 + TODAY;

export const LETTERS = ["M", "T", "W", "T", "F", "S", "S"];
export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];
/** The month that starts in a week, by the number of that week. */
export const MONTHS: Record<number, string> = { 0: "Jan", 4: "Feb", 8: "Mar" };
export const TIMES = ["Morning", "Midday", "Evening"];

export const COLORS = [colors.mint, colors.coral, colors.butter, colors.cream];

export const HABITS: Habit[] = [
  {
    id: "walk",
    name: "Walk before work",
    when: "Morning",
    color: colors.mint,
    days: "xxxoxxo xxxxxxo xoxxxxx xxxxxxx xxxxxxx xxxxxox xxxxxxx xxxxoxx xxxxxxx xxxxxxx xoxxxxx xxxxo..",
  },
  {
    id: "read",
    name: "Read ten pages",
    when: "Evening",
    color: colors.butter,
    days: "xoxxoox xxoxxxx xxxxoxx xxxxxxx xoxxxxx xxxxxxx xxxxxox xxxxxxx xxxxxxx xxxoxxx xxxxxxx xoxxo..",
  },
  {
    id: "stretch",
    name: "Stretch my back",
    when: "Midday",
    color: colors.coral,
    days: "xxoxx-- xxxxx-- oxxxx-- xxxxx-- xxxxx-- xxxox-- xxxxx-- xxxxx-- xxoxx-- xxxxx-- xxxxx-- xxxxx-.",
  },
  {
    id: "bed",
    name: "Lights out by eleven",
    when: "Evening",
    color: colors.cream,
    days: "ooxxxoo xoxxxoo xxxxooo xxxxxoo xxxoxox xxxxxoo xxxxxxo xxoxxox xxxxxox xxxxxxo xxxxxox xxoxo..",
  },
].map((habit) => ({ ...habit, days: habit.days.replaceAll(" ", "") }));

export type Draft = { name: string; days: boolean[]; when: string };
export const EMPTY: Draft = { name: "", days: LETTERS.map(() => true), when: "Morning" };
/** What the new habit page shows when it is opened directly. */
export const SAMPLE: Draft = {
  name: "Water the plants",
  days: [true, false, false, true, false, false, true],
  when: "Evening",
};

/** A new habit starts today; the weeks before it stay blank. */
export function create(draft: Draft, id: string, count: number): Habit {
  const past = "-".repeat(NOW);
  const rest = draft.days
    .slice(TODAY)
    .map((on, i) => (on ? (i === 0 ? "o" : ".") : "-"))
    .join("");
  return {
    id,
    name: draft.name.trim(),
    when: draft.when,
    color: COLORS[count % COLORS.length] ?? colors.mint,
    days: past + rest,
  };
}

export const marksOf = (habit: Habit) => [...habit.days] as Mark[];
export const thisWeek = (habit: Habit) => marksOf(habit).slice(-7);
export const isDone = (habit: Habit) => habit.days[NOW] === "x";
export const isPlanned = (habit: Habit) => habit.days[NOW] !== "-";

export const toggle = (habit: Habit): Habit => ({
  ...habit,
  days: habit.days.slice(0, NOW) + (isDone(habit) ? "o" : "x") + habit.days.slice(NOW + 1),
});

/** Days in a row; a day that was not planned does not break it, and today still has time. */
export function runs(habit: Habit) {
  let best = 0;
  let now = 0;
  marksOf(habit)
    .slice(0, NOW + 1)
    .forEach((mark, day) => {
      if (mark === "x") now += 1;
      if (mark === "o" && day < NOW) now = 0;
      best = Math.max(best, now);
    });
  return { best, now };
}

/** A friendly line about the last day that was missed. */
export function kindLine(habit: Habit) {
  const missed = habit.days.slice(0, NOW).lastIndexOf("o");
  const { now } = runs(habit);
  if (!habit.days.slice(0, NOW).includes("x")) return "Today is the first day. Start small.";
  if (missed < 0) return "Not one day missed so far.";
  if (now === 0) return "Yesterday slipped by. Today you simply go on.";
  const name = DAY_NAMES[missed % 7];
  const since = now === 1 ? "You were back the next time." : `${now} good days since then.`;
  return `You missed ${missed > NOW - 7 ? "" : "a "}${name}. ${since}`;
}
