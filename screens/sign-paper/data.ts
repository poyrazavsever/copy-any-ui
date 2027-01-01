import { around, type Box, type Point, written } from "./ink";

/** A name on the paper: the strokes as drawn, or the typed letters. */
export type Signature = { strokes: string[]; box: Box; typed?: string };
export type Person = {
  id: string;
  name: string;
  part: string;
  signature?: Signature;
  when?: string;
};

export const PAPER = {
  title: "Rental agreement",
  about: "Garden room, 8 Alder Lane",
  /** Said again above the line where you sign. */
  core: "€420 a month for a year from 1 May",
  place: "Norrby",
};

export type Clause = { title: string; text: string; short?: string };

export const CLAUSES: Clause[] = [
  {
    title: "The room",
    text: "Edith Falk lets to Jonas Wik the garden room behind the house at 8 Alder Lane, with its own door, wash basin and wood stove.",
  },
  {
    title: "Rent",
    text: "The rent is €420 for each calendar month, payable in advance and no later than the first day of that month. Heating and water are included. On signing, the tenant pays a deposit of €840, returned within thirty days of the end of the agreement, less the cost of any damage.",
    short:
      "You pay €420 on the first of each month. The €840 deposit comes back if nothing is broken.",
  },
  {
    title: "Time",
    text: "The agreement begins on 1 May 2027 and ends on 30 April 2028 without notice being required. Either party may end it earlier by giving the other two full calendar months’ notice in writing.",
    short: "It runs for one year. Both of you can leave earlier with two months’ notice.",
  },
  {
    title: "Use",
    text: "The room is let for work and not as a dwelling. Machines that can be heard in the house are used only between nine in the morning and six in the evening, and not on Sundays.",
    short: "Work here, do not live here. Loud tools from 9 to 18, never on Sunday.",
  },
  {
    title: "Repairs",
    text: "The landlord keeps the roof, the windows and the stove in good order. The tenant reports any fault within seven days.",
  },
];

/** What your phone would say when you sign. Use the real time in your app. */
export const NOW = "14 April, 16:05";

// Two made-up hands, so the pages look right before anybody has drawn.
const JONAS: Point[][] = [
  [
    [44, 42],
    [56, 33],
    [70, 30],
    [66, 56],
    [58, 94],
    [48, 124],
    [32, 136],
    [22, 124],
    [36, 108],
    [62, 98],
    [80, 92],
    [90, 84],
    [80, 88],
    [78, 102],
    [90, 104],
    [96, 92],
    [90, 85],
    [102, 91],
    [112, 88],
    [110, 106],
    [118, 91],
    [127, 89],
    [126, 106],
    [136, 100],
    [148, 90],
    [138, 91],
    [136, 105],
    [147, 103],
    [151, 90],
    [151, 106],
    [162, 99],
    [171, 87],
    [165, 95],
    [173, 104],
    [163, 109],
    [186, 100],
  ],
  [
    [198, 48],
    [203, 78],
    [209, 106],
    [222, 68],
    [233, 106],
    [246, 70],
    [256, 36],
  ],
  [
    [258, 84],
    [254, 106],
    [266, 100],
    [276, 66],
    [284, 36],
    [274, 78],
    [268, 108],
    [276, 92],
    [292, 80],
    [278, 92],
    [290, 108],
    [316, 98],
  ],
  [
    [261, 68],
    [263, 69],
  ],
];
const EDITH: Point[][] = [
  [
    [92, 44],
    [70, 36],
    [50, 48],
    [58, 68],
    [78, 72],
    [52, 78],
    [40, 100],
    [58, 116],
    [92, 104],
    [110, 84],
  ],
  [
    [132, 110],
    [140, 72],
    [148, 38],
    [172, 34],
    [214, 30],
  ],
  [
    [130, 76],
    [160, 72],
    [178, 70],
  ],
  [
    [190, 82],
    [176, 84],
    [172, 100],
    [184, 102],
    [194, 86],
    [194, 102],
    [206, 84],
    [216, 42],
    [210, 76],
    [210, 102],
    [222, 94],
    [234, 44],
    [226, 104],
    [232, 90],
    [246, 80],
    [234, 92],
    [248, 106],
    [300, 96],
  ],
];
const hand = (points: Point[][]): Signature => {
  const strokes = points.map(written);
  return { strokes, box: around(strokes) };
};

export const ME = "jonas";
export const SAMPLE = hand(JONAS);
export const PEOPLE: Person[] = [
  {
    id: "edith",
    name: "Edith Falk",
    part: "Landlord",
    signature: hand(EDITH),
    when: "12 April, 9:20",
  },
  { id: ME, name: "Jonas Wik", part: "Tenant" },
  { id: "tomas", name: "Tomas Brandt", part: "Vouches for the rent" },
];
