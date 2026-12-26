/* Every number in the guide comes from the finished garment. The body range of a size is worked out from it,
   so the tape, the table and the sentence can never disagree. All lengths in centimetres. */

export type Kind = "shirt" | "trousers" | "jacket";
export type Unit = "cm" | "in";

export type Garment = {
  kind: Kind;
  name: string;
  /** Where the tape goes. */
  round: string;
  sizes: string[];
  /** Finished garment at the tape, all the way round. */
  made: number[];
  /** Room between body and cloth as it is drawn, and how much more or less a taste can ask for. */
  room: number;
  taste: number;
  first: number;
  low: number;
  high: number;
  rows: { name: string; values: number[] }[];
};

export const garments: Garment[] = [
  {
    kind: "shirt",
    name: "Shirt",
    round: "chest",
    sizes: ["XS", "S", "M", "L", "XL", "2XL", "3XL"],
    made: [100, 106, 112, 118, 124, 132, 140],
    room: 15,
    taste: 7,
    first: 97,
    low: 82,
    high: 129,
    rows: [
      { name: "Shoulders", values: [43, 44.5, 46, 47.5, 49, 51, 53] },
      { name: "Back length", values: [70, 72, 74, 76, 78, 80, 82] },
      { name: "Sleeve", values: [60, 61, 62, 63, 64, 65, 66] },
    ],
  },
  {
    kind: "trousers",
    name: "Trousers",
    round: "waist",
    sizes: ["28", "30", "32", "34", "36", "38", "40"],
    made: [74, 79, 84, 89, 94, 99, 104],
    room: 2.5,
    taste: 2.5,
    first: 82,
    low: 69,
    high: 104,
    rows: [
      { name: "Hips", values: [96, 101, 106, 111, 116, 121, 126] },
      { name: "Inside leg", values: [80, 80, 82, 82, 83, 83, 84] },
      { name: "Hem", values: [36, 37, 38, 39, 40, 41, 42] },
    ],
  },
  {
    kind: "jacket",
    name: "Jacket",
    round: "chest",
    sizes: ["44", "46", "48", "50", "52", "54", "56"],
    made: [102, 106, 110, 114, 118, 122, 126],
    room: 14,
    taste: 5,
    first: 98,
    low: 86,
    high: 114,
    rows: [
      { name: "Shoulders", values: [43, 44, 45, 46, 47, 48, 49] },
      { name: "Back length", values: [71, 72, 73, 74, 75, 76, 77] },
      { name: "Sleeve", values: [62, 62.5, 63, 63.5, 64, 64.5, 65] },
    ],
  },
];

const middle = (g: Garment, i: number) => (g.made[i] + g.made[i + 1]) / 2 - g.room;

/** The body a size is made for. */
export function range(g: Garment, i: number): [number, number] {
  return [i ? middle(g, i - 1) : g.low, i < g.made.length - 1 ? middle(g, i) : g.high];
}

export type Answer = {
  size: number;
  /** A place on the scale of sizes: 2.5 is half way between the third and the fourth. */
  place: number;
  /** The neighbour, when the tape falls between two sizes. */
  other: number | null;
};

/** `taste` runs from -1, close, to 1, loose. */
export function answer(g: Garment, body: number, taste: number): Answer {
  const want = body + g.room + taste * g.taste;
  const last = g.made.length - 1;
  let place = 0;
  if (want >= g.made[last]) place = last;
  else if (want > g.made[0]) {
    const i = g.made.findIndex((m) => m > want) - 1;
    place = i + (want - g.made[i]) / (g.made[i + 1] - g.made[i]);
  }
  /* Half way counts as the bigger one: cloth can be taken in, not let out. */
  const size = Math.min(last, Math.floor(place + 0.5));
  const gap = place - Math.floor(place);
  const other = Math.abs(gap - 0.5) < 0.17 ? (size > place ? size - 1 : size + 1) : null;
  return { size, place, other };
}

const half = (v: number) => Math.round(v * 2) / 2;

export const inUnit = (cm: number, unit: Unit) => (unit === "cm" ? half(cm) : half(cm / 2.54));

export function say(cm: number, unit: Unit) {
  return `${inUnit(cm, unit)} ${unit}`;
}
