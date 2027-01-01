import { type Day, type LeapRule, nextBirthday } from "./dates";

export type Person = {
  id: string;
  name: string;
  born: Day;
  likes: string;
  gifts: { year: number; what: string }[];
  /** Something you noticed long before the day. */
  idea: { when: string; what: string; why: string };
  words: string;
};

/** SAMPLE DATA. Today is a Monday. */
export const TODAY: Day = { year: 2027, month: 2, day: 22 };
/** Cards go out at this time on the day. */
export const MORNING = "8:00";

const day = (year: number, month: number, date: number): Day => ({ year, month, day: date });

export const PEOPLE: Person[] = [
  {
    id: "jonas",
    name: "Jonas",
    born: day(1996, 2, 29),
    likes: "Cold lakes, rye bread and old maps",
    gifts: [
      { year: 2026, what: "Swimming goggles" },
      { year: 2025, what: "A map of the northern lakes" },
      { year: 2024, what: "A day at the sauna" },
    ],
    idea: { when: "July", what: "A folding saw", why: "The old one broke at the camp." },
    words: "No 29th this year. We sing anyway, and loudly. See you at the lake.",
  },
  {
    id: "edda",
    name: "Edda",
    born: day(1961, 3, 26),
    likes: "Tulips, crosswords and strong tea",
    gifts: [
      { year: 2026, what: "A tea strainer" },
      { year: 2025, what: "Forty tulip bulbs" },
      { year: 2024, what: "A reading lamp" },
    ],
    idea: { when: "August", what: "A wide straw hat", why: "For the garden, not for the beach." },
    words: "The tulips are right on time, and so are you. Lunch is on me.",
  },
  {
    id: "tomas",
    name: "Tomas",
    born: day(1988, 4, 14),
    likes: "Night trains and very hot soup",
    gifts: [
      { year: 2026, what: "A wool blanket" },
      { year: 2025, what: "Two enamel mugs" },
      { year: 2024, what: "A railway atlas" },
    ],
    idea: { when: "June", what: "A small travel chess set", why: "We played on napkins." },
    words: "One more year of window seats. Save me the one next to it.",
  },
  {
    id: "lotte",
    name: "Lotte",
    born: day(2019, 6, 3),
    likes: "Snails, yellow things and being tall",
    gifts: [
      { year: 2026, what: "A magnifying glass" },
      { year: 2025, what: "Yellow rain boots" },
      { year: 2024, what: "Finger paints" },
    ],
    idea: { when: "September", what: "A real torch", why: "For looking under the hedge." },
    words: "Eight! That is twice as much as four. I am bringing the cake.",
  },
  {
    id: "henrike",
    name: "Henrike",
    born: day(1954, 7, 19),
    likes: "Choir, plums and long letters",
    gifts: [
      { year: 2026, what: "Good writing paper" },
      { year: 2025, what: "Concert tickets" },
      { year: 2024, what: "A plum tree" },
    ],
    idea: { when: "August", what: "A jam pan", why: "The tree had its first plums." },
    words: "I hope somebody sings for you today. I will, on the phone, at ten.",
  },
  {
    id: "bo",
    name: "Bo",
    born: day(1990, 9, 8),
    likes: "Bicycles, salt liquorice and lists",
    gifts: [
      { year: 2026, what: "A brass bell" },
      { year: 2025, what: "Three notebooks" },
      { year: 2024, what: "A tool roll" },
    ],
    idea: { when: "July", what: "Wool riding gloves", why: "Cold fingers even in summer." },
    words: "Number one on today's list: cake. Number two: cake.",
  },
  {
    id: "selma",
    name: "Selma",
    born: day(1985, 10, 21),
    likes: "Mushrooms, rain and crime novels",
    gifts: [
      { year: 2026, what: "A mushroom knife" },
      { year: 2025, what: "Four old paperbacks" },
      { year: 2024, what: "A willow basket" },
    ],
    idea: { when: "August", what: "A thermos that closes", why: "The bag was full of tea." },
    words: "May it rain just enough for mushrooms. Happy birthday.",
  },
  {
    id: "anton",
    name: "Anton",
    born: day(1979, 12, 5),
    likes: "Records, pickles and early mornings",
    gifts: [
      { year: 2026, what: "A record brush" },
      { year: 2025, what: "A pickle jar with a weight" },
      { year: 2024, what: "A kitchen radio" },
    ],
    idea: { when: "June", what: "An egg timer that rings", why: "The phone one goes unheard." },
    words: "You will read this before anyone else is awake. Good morning.",
  },
  {
    id: "yusuf",
    name: "Yusuf",
    born: day(1993, 1, 30),
    likes: "Kites, pistachios and bad jokes",
    gifts: [
      { year: 2027, what: "Kite line, 50 metres" },
      { year: 2026, what: "A kilo of pistachios" },
      { year: 2025, what: "A joke book" },
    ],
    idea: { when: "July", what: "A wind meter", why: "We guessed wrong all day." },
    words: "I had a joke ready. You have heard it. Happy birthday anyway.",
  },
];

export type Rules = Record<string, LeapRule>;
export type Guest = Person & ReturnType<typeof nextBirthday>;

/** Everybody with their next birthday, the nearest first. */
export const lineUp = (rules: Rules): Guest[] =>
  PEOPLE.map((person) => ({
    ...person,
    ...nextBirthday(person.born, TODAY, rules[person.id] ?? "before"),
  })).sort((a, b) => a.days - b.days);

export const inDays = (days: number) =>
  days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`;
