/** Where everything stands, for each of the four letters. All numbers are shares of the page. */
export type Setting = {
  /** The headline hangs from this line, the facts from that one. */
  head: number;
  facts: number;
  /** Two more lines that belong to no text. */
  loose: [number, number];
  /** Upright lines; the pink words stand at the first, the text at the second. */
  cols: [number, number, number];
  letter: { x: number; y: number; size: number };
};

export const wide: Setting[] = [
  {
    head: 0.765,
    facts: 0.3,
    loose: [0.15, 0.53],
    cols: [0, 0.167, 0.5],
    letter: { x: 0.8, y: 0.5, size: 1.16 },
  },
  {
    head: 0.5,
    facts: 0.77,
    loose: [0.2, 0.36],
    cols: [0.083, 0.25, 0.5],
    letter: { x: 0.79, y: 0.28, size: 1.1 },
  },
  {
    head: 0.33,
    facts: 0.72,
    loose: [0.2, 0.955],
    cols: [0, 0.167, 0.333],
    letter: { x: 0.82, y: 0.94, size: 1.32 },
  },
  {
    head: 0.165,
    facts: 0.62,
    loose: [0.49, 0.89],
    cols: [0.167, 0.333, 0.583],
    letter: { x: 0.905, y: 0.53, size: 1.22 },
  },
];
/** On upright screens the size counts mostly from the width. */
export const tall: Setting[] = [
  {
    head: 0.15,
    facts: 0.34,
    loose: [0.52, 0.94],
    cols: [0, 0.36, 0.7],
    letter: { x: 0.73, y: 0.86, size: 1.4 },
  },
  {
    head: 0.34,
    facts: 0.15,
    loose: [0.56, 0.9],
    cols: [0, 0.36, 0.64],
    letter: { x: 0.68, y: 0.79, size: 1.04 },
  },
  {
    head: 0.19,
    facts: 0.38,
    loose: [0.6, 0.86],
    cols: [0, 0.36, 0.5],
    letter: { x: 0.68, y: 0.9, size: 1.5 },
  },
  {
    head: 0.35,
    facts: 0.15,
    loose: [0.66, 0.82],
    cols: [0, 0.36, 0.8],
    letter: { x: 0.82, y: 0.8, size: 1.12 },
  },
];

export const words = [
  {
    head: ["Find the form.", "Then stop."],
    tint: ["A studio", "for signs"],
    text: "Fuge is four people in one room. We draw letters, set books and tell buildings how to speak.",
  },
  {
    head: ["Use one idea.", "Use it well."],
    tint: ["Typefaces,", "one a year"],
    text: "Each family has to work at six points on a label and at six metres on the side of a barn.",
  },
  {
    head: ["Get the grid.", "Then leave it."],
    tint: ["Books and", "posters"],
    text: "The grid is where we begin. It holds the page until the page can hold itself.",
  },
  {
    head: ["Edit it down.", "Once more."],
    tint: ["Signs for", "real places"],
    text: "A sign has one second. We take words away until the arrow is enough.",
  },
];
