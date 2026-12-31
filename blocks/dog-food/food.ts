/** The sums behind the bowl. Resting energy is 70 x weight^0.75 kcal a day, a common rule of thumb. */

export const KCAL_PER_GRAM = 3.7;
export const DAYS = 30;
export const FREE_FROM = 30;
export const POST = 3.5;

export const AGES = [
  { name: "Puppy", note: "4 to 12 months", by: 1.25 },
  { name: "Grown", note: "1 to 8 years", by: 1 },
  { name: "Older", note: "over 8", by: 0.9 },
];

export const MOVES = [
  { name: "Mostly sofa", by: 1.4 },
  { name: "Two walks", by: 1.6 },
  { name: "Never stops", by: 1.9 },
];

export const KINDS = [
  {
    name: "Chicken",
    with: "and barley",
    kilo: 5.2,
    bag: "--page-pink",
    ink: "--page-cobalt",
    parts: [
      ["Fresh chicken", 40],
      ["Barley", 22],
      ["Sweet potato", 14],
      ["Peas", 8],
      ["Chicken fat", 6],
      ["Beet pulp", 5],
      ["Minerals and vitamins", 5],
    ],
  },
  {
    name: "Herring",
    with: "and oats",
    kilo: 5.9,
    bag: "--page-cobalt",
    ink: "--page-sheet",
    parts: [
      ["Herring", 36],
      ["Oats", 26],
      ["Potato", 14],
      ["Peas", 9],
      ["Herring oil", 5],
      ["Beet pulp", 5],
      ["Minerals and vitamins", 5],
    ],
  },
  {
    name: "Lamb",
    with: "and rice",
    kilo: 6.4,
    bag: "--page-sheet",
    ink: "--page-fg",
    parts: [
      ["Lamb", 34],
      ["Brown rice", 28],
      ["Carrot", 13],
      ["Peas", 9],
      ["Lamb fat", 6],
      ["Beet pulp", 5],
      ["Minerals and vitamins", 5],
    ],
  },
] as const;

/** Grams a day, to the nearest five. */
export function bowl(kg: number, age: number, move: number) {
  const kcal = 70 * kg ** 0.75 * MOVES[move].by * AGES[age].by;
  return Math.max(5, Math.round(kcal / KCAL_PER_GRAM / 5) * 5);
}

/** Thirty days of food in pence, so nothing is lost in rounding. */
export const monthPence = (grams: number, kind: number) =>
  Math.round(((grams * DAYS) / 1000) * KINDS[kind].kilo * 100);

export const postPence = (food: number) => (food >= FREE_FROM * 100 ? 0 : POST * 100);

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export const kilos = (grams: number) => `${Number(((grams * DAYS) / 1000).toFixed(2))} kg`;
