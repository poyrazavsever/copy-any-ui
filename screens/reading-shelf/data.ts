import { colors } from "./theme";

export type Book = {
  id: string;
  title: string;
  writer: string;
  pages: number;
  /** The page you are on; the last page means it is finished. */
  page: number;
  /** How tall it stands, as a part of the tallest book. */
  tall: number;
  cover: string;
  word: string;
  note: string;
};

export const BOOKS: Book[] = [
  {
    id: "orchard",
    title: "The Tin Orchard",
    writer: "Per Lindqvar",
    pages: 264,
    page: 264,
    tall: 0.86,
    cover: colors.pale,
    word: colors.ink,
    note: "",
  },
  {
    id: "herons",
    title: "A House of Herons",
    writer: "Sunniva Cole",
    pages: 412,
    page: 0,
    tall: 0.96,
    cover: colors.blue,
    word: "#FFFFFF",
    note: "",
  },
  {
    id: "rivers",
    title: "Nine Quiet Rivers",
    writer: "Odile Marsh",
    pages: 318,
    page: 142,
    tall: 0.9,
    cover: colors.coral,
    word: colors.ink,
    note: "The ferryman never says where he sleeps. Look out for the blue coat.",
  },
  {
    id: "letters",
    title: "Low Tide Letters",
    writer: "Tomas Arkwell",
    pages: 208,
    page: 0,
    tall: 0.78,
    cover: colors.paper,
    word: colors.ink,
    note: "",
  },
  {
    id: "bread",
    title: "Salt and Slow Bread",
    writer: "Nadia Fenn",
    pages: 356,
    page: 61,
    tall: 1,
    cover: colors.nightSoft,
    word: colors.onNight,
    note: "Try the rye on page 58 again, with less water.",
  },
  {
    id: "allotment",
    title: "The Long Allotment",
    writer: "Edwin Pryce",
    pages: 240,
    page: 0,
    tall: 0.84,
    cover: colors.pale,
    word: colors.ink,
    note: "",
  },
];

/** The book in your hand when the app opens. */
export const OPEN = "rivers";

/** What today already holds when the app opens. */
export const TODAY = { month: 9, startPage: 118, minutes: 35 };

export const YEAR = 2026;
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

export type Read = { title: string; writer: string; pages: number; month: number };

/** Every book finished this year. */
export const READS: Read[] = [
  { title: "Winter Ferry", writer: "Anselm Roe", pages: 288, month: 0 },
  { title: "The Glass Beekeeper", writer: "Ilse Marrow", pages: 344, month: 0 },
  { title: "Small Hours, Large Rooms", writer: "Dov Hartley", pages: 192, month: 1 },
  { title: "The Map Mender", writer: "Rosa Quill", pages: 420, month: 2 },
  { title: "Under the Plum Tree", writer: "Kenji Orr", pages: 236, month: 2 },
  { title: "Eleven Doors North", writer: "Sunniva Cole", pages: 312, month: 3 },
  { title: "The Weather Clerk", writer: "Fergus Holm", pages: 270, month: 4 },
  { title: "Paper Boats", writer: "Lina Voss", pages: 164, month: 4 },
  { title: "A Field Called Sunday", writer: "Edwin Pryce", pages: 298, month: 4 },
  { title: "The Copper Kettle", writer: "Greta Low", pages: 226, month: 6 },
  { title: "Harbour Lights Out", writer: "Tomas Arkwell", pages: 384, month: 6 },
  { title: "Swimming to Halden", writer: "Per Lindqvar", pages: 252, month: 7 },
  { title: "The Moth Collector", writer: "Odile Marsh", pages: 330, month: 7 },
  { title: "One Good Coat", writer: "Nadia Fenn", pages: 204, month: 8 },
  { title: "The Tin Orchard", writer: "Per Lindqvar", pages: 264, month: 8 },
];

export const where = (book: Book) => {
  if (book.page >= book.pages) return `Finished, ${book.pages} pages`;
  return book.page > 0 ? `Page ${book.page} of ${book.pages}` : `${book.pages} pages, not started`;
};

export const count = (sum: number, word: string) => `${sum} ${word}${sum === 1 ? "" : "s"}`;
