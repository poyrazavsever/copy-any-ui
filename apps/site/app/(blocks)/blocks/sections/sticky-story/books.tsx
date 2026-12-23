import type { ReactNode } from "react";

export type Book = {
  title: string;
  author: string;
  pages: number;
  note: string;
  /** Which --sec-* pair the cloth uses, see the CSS module. */
  cloth: string;
  /** thickness, height, cover width */
  t: number;
  h: number;
  w: number;
  mark: ReactNode;
};

/** Covers carry one small blocked drawing each, on a 100 x 60 field. */
export const books: Book[] = [
  {
    title: "Salt for the Road",
    author: "Ines Varga",
    pages: 212,
    note: "Two sisters drive a van of sea salt inland. Take it on a train.",
    cloth: "ink",
    t: 44,
    h: 306,
    w: 212,
    mark: <path d="M8 46 38 12l14 17 9-10 31 27z" />,
  },
  {
    title: "The Tin Orchard",
    author: "Tomas Eland",
    pages: 340,
    note: "A roofer plants forty metal trees, then waits for spring.",
    cloth: "moss",
    t: 56,
    h: 322,
    w: 220,
    mark: (
      <>
        <circle cx="26" cy="24" r="13" />
        <circle cx="74" cy="24" r="13" />
        <circle cx="50" cy="24" r="8" />
        <path d="M26 37v17M74 37v17M50 32v22" />
      </>
    ),
  },
  {
    title: "Eleven Winters at Sorrel",
    author: "R. K. Osei",
    pages: 428,
    note: "Long and slow, and you will miss the dog when it ends.",
    cloth: "wine",
    t: 62,
    h: 330,
    w: 222,
    mark: <path d="M50 6v48M29 18l42 24M71 18 29 42M42 9l8 7 8-7M42 51l8-7 8 7" />,
  },
  {
    title: "A Short Guide to Fog",
    author: "Marta Lindqvist",
    pages: 164,
    note: "Forty kinds of fog, each with a walk to go and stand in it.",
    cloth: "cream",
    t: 40,
    h: 312,
    w: 216,
    mark: <path d="M10 12h52M30 22h60M6 32h58M36 42h56M20 52h44" />,
  },
  {
    title: "Letters from the Ferry",
    author: "Jon Abara",
    pages: 256,
    note: "Written on ticket stubs, nine minutes at a time.",
    cloth: "rust",
    t: 48,
    h: 300,
    w: 208,
    mark: <path d="M18 30h64l-9 14H27zM40 30V14h22v16M4 52q11.5-7 23 0t23 0 23 0 23 0" />,
  },
  {
    title: "Mr. Pell Repairs a Clock",
    author: "Lena Moreau",
    pages: 198,
    note: "Nothing happens for a hundred pages. It is wonderful.",
    cloth: "ochre",
    t: 44,
    h: 318,
    w: 214,
    mark: (
      <>
        <circle cx="50" cy="30" r="24" />
        <path d="M50 14v16l11 8" />
      </>
    ),
  },
  {
    title: "The Mapmaker Has a Cold",
    author: "Idris Fenn",
    pages: 288,
    note: "He draws the whole coast wrong, and one town is glad of it.",
    cloth: "blue",
    t: 52,
    h: 324,
    w: 220,
    mark: <path d="M12 12l25-6 26 8 25-6v40l-25 6-26-8-25 6zM37 6v40M63 14v40" />,
  },
  {
    title: "Bread for Strangers",
    author: "Oda Winther",
    pages: 232,
    note: "One loaf, one storm, one table. Read it hungry.",
    cloth: "cream",
    t: 46,
    h: 304,
    w: 212,
    mark: <path d="M10 46V30c0-14 14-20 40-20s40 6 40 20v16zM34 20l7 12M50 18l7 12M66 20l7 12" />,
  },
  {
    title: "A House Under Moss",
    author: "Pia Karlsen",
    pages: 304,
    note: "A quiet ghost story. The ghost is mostly gardening.",
    cloth: "moss",
    t: 54,
    h: 316,
    w: 218,
    mark: <path d="M22 54V28L50 8l28 20v26zM44 54V38h12v16" />,
  },
];
