import type { ImageSource } from "expo-image";

/** Names are set in two lines, so the plates always lie at the same height. A course without a picture is shown as an empty plate. */
export type Course = { id: string; name: string; note: string; picture?: ImageSource };

export const COURSES: Course[] = [
  {
    id: "saffron",
    name: "Saffron\ncarrots",
    note: "With olives, beetroot and chilli",
    picture: require("./pictures/saffron.webp"),
  },
  {
    id: "clams",
    name: "Clams and\nnoodles",
    note: "In a tomato broth, opened in the pan",
    picture: require("./pictures/clams.webp"),
  },
  {
    id: "cod",
    name: "Cod on\nsweetcorn",
    note: "Crisp skin, green peas, red onion",
    picture: require("./pictures/cod.webp"),
  },
  {
    id: "salmon",
    name: "Salmon\nand herbs",
    note: "Charred broccoli, quinoa, almonds",
    picture: require("./pictures/salmon.webp"),
  },
  { id: "last", name: "The last\nplate", note: "Something sweet. We decide that evening" },
];

/** Whole euros, for one guest and all five courses. */
export const PRICE = 72;

export const GUESTS = [1, 2, 3, 4, 5, 6];
const GUEST_WORDS = [
  "",
  "One guest",
  "Two guests",
  "Three guests",
  "Four guests",
  "Five guests",
  "Six guests",
];
export const guestWords = (guests: number) => GUEST_WORDS[guests] ?? `${guests} guests`;

/** The next evenings the kitchen is open. */
export const DAYS = [
  { id: "10", short: "Thu", long: "Thursday 10 June" },
  { id: "11", short: "Fri", long: "Friday 11 June" },
  { id: "12", short: "Sat", long: "Saturday 12 June" },
  { id: "13", short: "Sun", long: "Sunday 13 June" },
  { id: "15", short: "Tue", long: "Tuesday 15 June" },
];

export const HOURS = ["18:00", "18:45", "19:30", "20:15", "21:00"];
/** Day and hour that are already taken. */
export const TAKEN = ["10 19:30", "11 20:15", "12 18:45", "12 19:30", "13 21:00"];

export type Table = { guests: number; day: string; hour: string };
/** The sample booking: replace with what this person picked last. */
export const TABLE: Table = { guests: 2, day: "11", hour: "19:30" };
