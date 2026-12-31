import { colors } from "./theme";

export type PersonId = "tilda" | "ruben" | "juno" | "oskar";
export type Person = { id: PersonId; name: string; ground: string; text: string };

/** The family: a name, a colour, and a text colour that can be read on it. */
export const PEOPLE: Person[] = [
  { id: "tilda", name: "Tilda", ground: "#AE4329", text: "#FFFFFF" },
  { id: "ruben", name: "Ruben", ground: "#53653A", text: "#FFFFFF" },
  { id: "juno", name: "Juno", ground: "#6A3A5C", text: "#FFFFFF" },
  { id: "oskar", name: "Oskar", ground: "#A4CEE8", text: "#35221A" },
];

export const WEEK = {
  month: "May",
  today: 13,
  days: [
    { day: 11, name: "Monday" },
    { day: 12, name: "Tuesday" },
    { day: 13, name: "Wednesday" },
    { day: 14, name: "Thursday" },
    { day: 15, name: "Friday" },
    { day: 16, name: "Saturday" },
    { day: 17, name: "Sunday" },
  ],
};

export type Plan = {
  id: string;
  title: string;
  who: PersonId[];
  /** Who brings them there. */
  takes?: PersonId;
  day: number;
  /** Hours of the day: 15.5 is half past three. */
  from: number;
  to: number;
};

/** One sample week: replace it with your own. */
export const PLANS: Plan[] = [
  { id: "a", title: "Swimming", who: ["oskar"], takes: "ruben", day: 11, from: 16, to: 17 },
  { id: "b", title: "Dentist", who: ["juno"], takes: "tilda", day: 12, from: 8.5, to: 9.25 },
  { id: "c", title: "Late shift", who: ["tilda"], day: 12, from: 14, to: 20 },
  { id: "d", title: "Football", who: ["oskar"], takes: "ruben", day: 13, from: 15.5, to: 17 },
  { id: "e", title: "Piano", who: ["juno"], takes: "tilda", day: 13, from: 16, to: 16.75 },
  { id: "f", title: "Choir", who: ["ruben"], day: 13, from: 19, to: 20.5 },
  { id: "g", title: "Early train", who: ["ruben"], day: 14, from: 7, to: 9 },
  { id: "h", title: "Sleepover", who: ["juno"], takes: "ruben", day: 15, from: 18, to: 20 },
  {
    id: "i",
    title: "Big lunch",
    who: ["tilda", "ruben", "juno", "oskar"],
    day: 16,
    from: 12,
    to: 15,
  },
];

export const REPEATS = ["Once", "Every week", "Every weekday"] as const;
export type Repeat = (typeof REPEATS)[number];
export type Draft = Omit<Plan, "id" | "takes"> & { repeat: Repeat };

/** What the new page shows when it is opened directly. */
export const SAMPLE_DRAFT: Draft = {
  title: "Football match",
  who: ["oskar"],
  day: 16,
  from: 9.5,
  to: 11,
  repeat: "Once",
};

export const personOf = (id: PersonId) => PEOPLE.find((one) => one.id === id) ?? PEOPLE[0];
export const nameOf = (id: PersonId) => personOf(id)?.name ?? "";
export const dayName = (day: number) => WEEK.days.find((one) => one.day === day)?.name ?? "";

/** One person has a colour of their own; more than one share the dark brown. */
export const colorsOf = (who: PersonId[]) => {
  const one = who.length === 1 && who[0] ? personOf(who[0]) : undefined;
  return { ground: one?.ground ?? colors.ink, text: one?.text ?? colors.onInk };
};
export const isFor = (plan: Plan, person?: PersonId) =>
  !person || plan.who.includes(person) || plan.takes === person;

/** 15.5 becomes 15:30 */
export const clock = (hour: number) =>
  `${Math.floor(hour)}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`;

/** Ruben takes Oskar; or just the names. */
export const whoLine = (plan: Plan) => {
  const names =
    plan.who.length === PEOPLE.length ? "Everybody" : plan.who.map(nameOf).join(" and ");
  return plan.takes ? `${nameOf(plan.takes)} takes ${names}` : names;
};
