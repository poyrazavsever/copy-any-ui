export const TOWN = "Tarnwick";
export const READER = "Edda Norling";
/** An even number of digits, as the code on the card needs. */
export const CARD = "290411730586";

/** How long a book may stay, and how long one waits at the desk. */
export const LOAN = 21;
export const KEPT = 7;

export type Loan = { id: number; title: string; left: number; renewed: boolean };
export const LOANS: Loan[] = [
  { id: 1, title: "The Salt Ferry", left: 3, renewed: false },
  { id: 2, title: "Nine Kinds of Moss", left: 9, renewed: false },
  { id: 3, title: "Letters from the Weir", left: 16, renewed: true },
];

export type Shape =
  "sun" | "rails" | "arch" | "drops" | "panes" | "legs" | "waves" | "keys" | "bridges" | "moon";

export type Book = {
  id: number;
  title: string;
  author: string;
  /** Where it stands, or null when it is out. */
  shelf: string | null;
  /** People before you, and the days until we expect it for you. */
  ahead: number;
  days: number;
  shape: Shape;
  paper: string;
  print: string;
};

export const BOOKS: Book[] = [
  {
    id: 1,
    title: "Honey in January",
    author: "Hanne Orvik",
    shelf: null,
    ahead: 1,
    days: 7,
    shape: "sun",
    paper: "#E3A72F",
    print: "#2A2029",
  },
  {
    id: 2,
    title: "Bread Before Light",
    author: "Ruth Amsel",
    shelf: "Shelf K 3",
    ahead: 0,
    days: 1,
    shape: "arch",
    paper: "#701523",
    print: "#F4D9C6",
  },
  {
    id: 3,
    title: "Slow Trains North",
    author: "Paul Dray",
    shelf: "Shelf D 14",
    ahead: 0,
    days: 1,
    shape: "rails",
    paper: "#24465C",
    print: "#FFFFFF",
  },
  {
    id: 4,
    title: "A Map of Puddles",
    author: "Ned Farrow",
    shelf: "Shelf P 8",
    ahead: 0,
    days: 1,
    shape: "drops",
    paper: "#FFFFFF",
    print: "#24465C",
  },
  {
    id: 5,
    title: "An Orchard Under Glass",
    author: "Ida Lowe",
    shelf: null,
    ahead: 2,
    days: 14,
    shape: "panes",
    paper: "#2C5B48",
    print: "#F1E7C8",
  },
  {
    id: 6,
    title: "How to Mend a Chair",
    author: "Sam Tolley",
    shelf: "Shelf M 21",
    ahead: 0,
    days: 1,
    shape: "legs",
    paper: "#EBB8A4",
    print: "#701523",
  },
  {
    id: 7,
    title: "Poems for High Tide",
    author: "Greta Moor",
    shelf: "Shelf V 2",
    ahead: 0,
    days: 1,
    shape: "waves",
    paper: "#F1E7C8",
    print: "#24465C",
  },
  {
    id: 8,
    title: "The Piano in the Barn",
    author: "Owen Hale",
    shelf: "Shelf H 9",
    ahead: 0,
    days: 1,
    shape: "keys",
    paper: "#2A2029",
    print: "#FFFFFF",
  },
  {
    id: 9,
    title: "Seven Small Bridges",
    author: "Lena Brandt",
    shelf: null,
    ahead: 4,
    days: 28,
    shape: "bridges",
    paper: "#C9532E",
    print: "#FFFFFF",
  },
  {
    id: 10,
    title: "Night Shift at the Zoo",
    author: "Bo Carver",
    shelf: "Shelf C 6",
    ahead: 0,
    days: 1,
    shape: "moon",
    paper: "#3A3F6B",
    print: "#F4D27A",
  },
];

export type Branch = { id: string; name: string; closed: number[]; note: string };
/** Days are counted from Sunday, 0. */
export const BRANCHES: Branch[] = [
  { id: "market", name: "Market Street", closed: [0], note: "Closed on Sunday" },
  { id: "hill", name: "Hill Road", closed: [0, 1], note: "Closed on Sunday and Monday" },
  { id: "harbour", name: "Harbour", closed: [0, 3], note: "Closed on Sunday and Wednesday" },
];

export type Hold = { book: Book; branch: string; day: number };

/** Today in this sample is Tuesday 6 May. */
const TODAY = { weekday: 2, date: 6 };
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The day so many days from today. May has 31 days, and nothing here goes past June. */
export function dayAt(ahead: number) {
  const date = TODAY.date + ahead;
  const weekday = (TODAY.weekday + ahead) % 7;
  const inMay = date <= 31;
  const number = inMay ? date : date - 31;
  return {
    weekday,
    number,
    name: WEEKDAYS[weekday] ?? "",
    month: inMay ? "May" : "June",
    text: `${WEEKDAYS[weekday]} ${number} ${inMay ? "May" : "June"}`,
  };
}

/** The first four days a branch is open once the book can be there. */
export function openDays(branch: Branch, from: number) {
  const days: number[] = [];
  for (let ahead = from; days.length < 4; ahead++)
    if (!branch.closed.includes(dayAt(ahead).weekday)) days.push(ahead);
  return days;
}

export const place = (ahead: number) => ["1st", "2nd", "3rd"][ahead] ?? `${ahead + 1}th`;
export const waiting = (ahead: number) =>
  ahead === 1 ? "1 person waiting" : `${ahead} people waiting`;
