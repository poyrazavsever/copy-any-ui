import type { ImageSource } from "expo-image";

export type Size = { id: string; cm: number; price: number };
export type Vessel = {
  id: string;
  /** Two words; the second one is set in italic. */
  name: [string, string];
  about: string;
  ground: string;
  /** The drawn hand beside it: the ground, a little darker. */
  hand: string;
  picture: ImageSource | number;
  /** Width of the picture for a height of 1. */
  shape: number;
  sizes: Size[];
};
export type OrderLine = { vessel: string; size: string; count: number };

/** Replace with your own pieces. Heights are real, prices are whole dollars. */
export const VESSELS: Vessel[] = [
  {
    id: "moss",
    name: ["Moss", "bottle"],
    about: "Ash glaze over dark stoneware. Holds one branch.",
    ground: "#E4D2CC",
    hand: "#D0B8B2",
    picture: require("./pictures/moss.webp"),
    shape: 441 / 640,
    sizes: [
      { id: "Small", cm: 14, price: 58 },
      { id: "Medium", cm: 22, price: 84 },
      { id: "Large", cm: 30, price: 120 },
    ],
  },
  {
    id: "ochre",
    name: ["Ochre", "jug"],
    about: "Bare terracotta, glazed inside. Pours well.",
    ground: "#C7AFB8",
    hand: "#B3979F",
    picture: require("./pictures/ochre.webp"),
    shape: 556 / 640,
    sizes: [
      { id: "Small", cm: 16, price: 62 },
      { id: "Medium", cm: 24, price: 90 },
      { id: "Large", cm: 34, price: 138 },
    ],
  },
  {
    id: "stem",
    name: ["Long", "stem"],
    about: "Thrown in one piece. The neck fits a single flower.",
    ground: "#EDE2DB",
    hand: "#DACAC1",
    picture: require("./pictures/stem.webp"),
    shape: 219 / 640,
    sizes: [
      { id: "Small", cm: 20, price: 54 },
      { id: "Medium", cm: 28, price: 76 },
      { id: "Large", cm: 38, price: 110 },
    ],
  },
  {
    id: "dune",
    name: ["Dune", "jar"],
    about: "Sand and rust from the kiln floor. No two are alike.",
    ground: "#BA9AA6",
    hand: "#A5838F",
    picture: require("./pictures/dune.webp"),
    shape: 418 / 640,
    sizes: [
      { id: "Small", cm: 12, price: 48 },
      { id: "Medium", cm: 20, price: 72 },
      { id: "Large", cm: 28, price: 104 },
    ],
  },
  {
    id: "dot",
    name: ["Dotted", "pitcher"],
    about: "Cobalt dots, painted by hand. Holds a litre and a half.",
    ground: "#DDB8AD",
    hand: "#C99F93",
    picture: require("./pictures/dot.webp"),
    shape: 526 / 640,
    sizes: [
      { id: "Small", cm: 15, price: 56 },
      { id: "Medium", cm: 21, price: 78 },
      { id: "Large", cm: 27, price: 98 },
    ],
  },
];

/** From the wrist to the tip of the middle finger. */
export const HAND_CM = 18;
export const DELIVERY = 12;
export const WRAP = 6;

export const ORDER: OrderLine[] = [
  { vessel: "moss", size: "Medium", count: 1 },
  { vessel: "stem", size: "Large", count: 1 },
];

export const find = (line: { vessel: string; size: string }) => {
  const vessel = VESSELS.find((item) => item.id === line.vessel) ?? VESSELS[0];
  return { vessel, size: vessel.sizes.find((item) => item.id === line.size) ?? vessel.sizes[1] };
};
