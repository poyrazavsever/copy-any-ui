/** Five pictures. 1 and 2 are the threads of the puzzle; the rest is sewn at the end. */
export type Thread = { name: string; colour: string; ink: string };
/** Small stitches from hole to hole, and knots, in squares from the top left. */
export type Extra = {
  colour: string;
  path?: [number, number][];
  knot?: [number, number];
  big?: number;
};
export type Picture = {
  name: string;
  size: number;
  threads: Thread[];
  rows: string[];
  extras: Extra[];
};

const red = { name: "Red", colour: "#cf3b34", ink: "#a8231f" };
const green = { name: "Green", colour: "#3f8a55", ink: "#22633a" };
const brown = { name: "Brown", colour: "#a8703c", ink: "#7b4817" };
const blue = { name: "Blue", colour: "#3b66b5", ink: "#264c94" };
const navy = { name: "Navy", colour: "#2f3f73", ink: "#2a3868" };
const yellow = { name: "Yellow", colour: "#e0a227", ink: "#805205" };
const ginger = { name: "Ginger", colour: "#dd7a2f", ink: "#97450b" };

const white = "#fbf7ee";
const dark = "#3a2b2b";

export const pictures: Picture[] = [
  {
    name: "Two cherries",
    size: 10,
    threads: [red, green],
    rows: [
      "......222.",
      "....22222.",
      "..222222..",
      "..2..2....",
      "..2...2...",
      ".111..2...",
      "11111.111.",
      "1111111111",
      ".111.11111",
      "......111.",
    ],
    extras: [
      {
        colour: "#bfe0a8",
        path: [
          [4, 2.5],
          [5, 2],
          [6, 1.5],
          [7, 1],
          [8, 0.5],
        ],
      },
      {
        colour: "#bfe0a8",
        path: [
          [6, 1.5],
          [6.2, 2.4],
        ],
      },
      {
        colour: "#7f1d1f",
        path: [
          [5.5, 6.4],
          [5, 7],
          [5, 8],
          [5.4, 8.8],
        ],
      },
      {
        colour: white,
        path: [
          [0.8, 7.4],
          [1.1, 6.6],
          [1.8, 6.2],
        ],
      },
      {
        colour: white,
        path: [
          [6.3, 8.4],
          [6.5, 7.6],
          [7.2, 7.2],
        ],
      },
    ],
  },
  {
    name: "A toadstool",
    size: 10,
    threads: [red, brown],
    rows: [
      "...1111...",
      "..111111..",
      ".111..111.",
      ".111..111.",
      "1111111111",
      "1..1111..1",
      "1111111111",
      "...2222...",
      "...2222...",
      "..222222..",
    ],
    extras: [
      {
        colour: "#5d3414",
        path: [
          [4, 7.4],
          [4, 8.2],
          [4, 9],
        ],
      },
      {
        colour: "#5d3414",
        path: [
          [5.5, 7.4],
          [5.5, 8.2],
        ],
      },
      {
        colour: "#4d9460",
        path: [
          [0.4, 10],
          [0.6, 9],
          [1, 10],
          [1.5, 8.9],
          [1.8, 10],
        ],
      },
      {
        colour: "#4d9460",
        path: [
          [8.2, 10],
          [8.5, 9.1],
          [8.9, 10],
          [9.4, 8.8],
          [9.7, 10],
        ],
      },
      { colour: white, knot: [6.5, 1] },
      { colour: white, knot: [5, 5.5] },
      { colour: white, knot: [3, 1.6] },
    ],
  },
  {
    name: "The blue teapot",
    size: 10,
    threads: [blue],
    rows: [
      "....11....",
      "...1111...",
      "..111111..",
      "1111111111",
      "11111111.1",
      ".1111111.1",
      "..11111111",
      "..1111111.",
      "...11111..",
      "..1111111.",
    ],
    extras: [
      {
        colour: "#a8c4f0",
        path: [
          [2, 3],
          [3, 3],
          [4, 3],
          [5, 3],
          [6, 3],
          [7, 3],
          [8, 3],
        ],
      },
      { colour: white, knot: [5, 5] },
      { colour: white, knot: [4.3, 5.7] },
      { colour: white, knot: [5.7, 5.7] },
      { colour: white, knot: [5, 6.4] },
      { colour: "#f0b93a", knot: [5, 5.7] },
      {
        colour: "#8f9bb0",
        path: [
          [0.6, 2.6],
          [0.2, 1.9],
          [0.8, 1.2],
          [0.4, 0.4],
        ],
      },
    ],
  },
  {
    name: "Out on the bay",
    size: 12,
    threads: [navy, yellow],
    rows: [
      "......1.....",
      ".....212....",
      "....22122...",
      "...2221222..",
      "..222212222.",
      "..22221.222.",
      ".2222212222.",
      "......1.....",
      "111111111111",
      ".1111111111.",
      "..11111111..",
      "............",
    ],
    extras: [
      {
        colour: red.colour,
        path: [
          [7, 0.2],
          [8.3, 0.6],
          [7, 1],
        ],
      },
      {
        colour: white,
        path: [
          [1.4, 9],
          [3, 9],
          [4.6, 9],
          [6.2, 9],
          [7.8, 9],
          [9.4, 9],
          [10.8, 9],
        ],
      },
      {
        colour: "#4f9cc4",
        path: [
          [0, 11.4],
          [1, 11],
          [2, 11.6],
          [3, 11.1],
          [4, 11.6],
          [5, 11.1],
          [6, 11.6],
          [7, 11.1],
          [8, 11.6],
          [9, 11.1],
          [10, 11.6],
          [11, 11.1],
          [12, 11.5],
        ],
      },
      {
        colour: dark,
        path: [
          [0.6, 2],
          [1.2, 1.5],
          [1.7, 2],
          [2.2, 1.5],
          [2.8, 2],
        ],
      },
    ],
  },
  {
    name: "Somebody waiting",
    size: 12,
    threads: [ginger],
    rows: [
      "..1...1.....",
      "..11.11.....",
      "..11111...11",
      "..11111....1",
      "..11111....1",
      "...111.....1",
      "..111111..11",
      "..1111111.1.",
      "..11111111..",
      "..11.11111..",
      "..11.11111..",
      ".111.111111.",
    ],
    extras: [
      { colour: dark, knot: [3.4, 3.5], big: 0.3 },
      { colour: dark, knot: [5.6, 3.5], big: 0.3 },
      { colour: "#f3a7a0", knot: [4.5, 4.3] },
      {
        colour: dark,
        path: [
          [2.2, 4.2],
          [0.9, 3.9],
        ],
      },
      {
        colour: dark,
        path: [
          [2.2, 4.7],
          [0.9, 5],
        ],
      },
      {
        colour: dark,
        path: [
          [6.8, 4.2],
          [8.1, 3.9],
        ],
      },
      {
        colour: dark,
        path: [
          [6.8, 4.7],
          [8.1, 5],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [7.8, 7.2],
          [7.2, 7.9],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [8.8, 8.2],
          [8.2, 8.9],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [9.8, 9.2],
          [9.1, 9.7],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [3.6, 2.2],
          [3.6, 2.8],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [4.5, 2.1],
          [4.5, 2.9],
        ],
      },
      {
        colour: "#9a4a14",
        path: [
          [5.4, 2.2],
          [5.4, 2.8],
        ],
      },
    ],
  },
];

export const answer = (p: Picture) =>
  p.rows.flatMap((r) => [...r].map((c) => (c === "." ? 0 : +c)));

/** The first picture is started for you: the leaf and one stalk. */
export const begun = (p: Picture) => answer(p).map((v, i) => (v === 2 && i < 40 ? 2 : 0));
