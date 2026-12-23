export const categories = ["Vases", "Jugs", "Cups", "Jars"] as const;

export type Piece = {
  id: string;
  name: string;
  kind: string;
  price: number;
  category: (typeof categories)[number];
  /** Natural size of the cut-out, and its height next to the tallest piece. */
  w: number;
  h: number;
  size: number;
};

// Photos on Unsplash, cut out by hand: Mark Huang (moss, dune), ORIENTO (stem), Pascal Bullan (dot),
// Allec Gomes (ochre), Clayton Robbins (blush), Peaky Frames (stack), Md Ishak Rahman (tide, milk).
export const pieces: Piece[] = [
  {
    id: "moss",
    name: "Moss",
    kind: "Bottle vase",
    price: 84,
    category: "Vases",
    w: 516,
    h: 748,
    size: 0.98,
  },
  {
    id: "stem",
    name: "Stem",
    kind: "Bud vase",
    price: 58,
    category: "Vases",
    w: 273,
    h: 794,
    size: 1,
  },
  {
    id: "dune",
    name: "Dune",
    kind: "Short vase",
    price: 76,
    category: "Vases",
    w: 492,
    h: 753,
    size: 0.92,
  },
  {
    id: "dot",
    name: "Dot",
    kind: "Milk jug",
    price: 46,
    category: "Jugs",
    w: 603,
    h: 734,
    size: 0.92,
  },
  {
    id: "ochre",
    name: "Ochre",
    kind: "Water jug",
    price: 92,
    category: "Jugs",
    w: 621,
    h: 714,
    size: 0.94,
  },
  {
    id: "blush",
    name: "Blush",
    kind: "Tall mug",
    price: 28,
    category: "Cups",
    w: 561,
    h: 743,
    size: 0.76,
  },
  {
    id: "stack",
    name: "Stack",
    kind: "Two espresso cups",
    price: 36,
    category: "Cups",
    w: 581,
    h: 723,
    size: 0.8,
  },
  {
    id: "tide",
    name: "Tide",
    kind: "Salt jar",
    price: 64,
    category: "Jars",
    w: 567,
    h: 708,
    size: 0.84,
  },
  {
    id: "milk",
    name: "Milk",
    kind: "Pantry jar",
    price: 70,
    category: "Jars",
    w: 436,
    h: 734,
    size: 0.9,
  },
];
