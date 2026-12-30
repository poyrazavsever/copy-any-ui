import type { ImageSource } from "expo-image";

export type Kind = "Jackets" | "Coats" | "Vests";
export type Look = {
  id: string;
  color: string;
  /** The dot you tap, and the ground the jacket lies on. */
  dot: string;
  ground: string;
  picture: ImageSource | number;
};
export type Model = {
  id: string;
  name: string;
  kind: Kind;
  about: string;
  price: number;
  looks: Look[];
};
export type BagLine = { model: string; look: string; size: string; count: number };

/** Replace with your own catalogue. Prices are whole dollars. */
export const MODELS: Model[] = [
  {
    id: "firn",
    name: "Firn jacket",
    kind: "Jackets",
    about: "Recycled down, 480 g. Packs into its own pocket.",
    price: 240,
    looks: [
      {
        id: "steel",
        color: "Steel blue",
        dot: "#3F6A87",
        ground: "#D3E0E9",
        picture: require("./pictures/steel.webp"),
      },
      {
        id: "silver",
        color: "Silver",
        dot: "#C3C9CD",
        ground: "#7FA3BC",
        picture: require("./pictures/silver.webp"),
      },
      {
        id: "navy",
        color: "Night",
        dot: "#14273A",
        ground: "#B3CBDB",
        picture: require("./pictures/navy.webp"),
      },
    ],
  },
  {
    id: "col",
    name: "Col coat",
    kind: "Coats",
    about: "A longer cut that covers the hips. 620 g.",
    price: 310,
    looks: [
      {
        id: "snow",
        color: "Snow",
        dot: "#E6E9EB",
        ground: "#8FB0C6",
        picture: require("./pictures/long.webp"),
      },
      {
        id: "navy",
        color: "Night",
        dot: "#14273A",
        ground: "#D3E0E9",
        picture: require("./pictures/long-navy.webp"),
      },
    ],
  },
  {
    id: "serac",
    name: "Serac vest",
    kind: "Vests",
    about: "Warm in the middle, free at the arms. 310 g.",
    price: 160,
    looks: [
      {
        id: "ice",
        color: "Ice",
        dot: "#8FB4C6",
        ground: "#E3EBF0",
        picture: require("./pictures/vest.webp"),
      },
      {
        id: "navy",
        color: "Night",
        dot: "#14273A",
        ground: "#A9C4D6",
        picture: require("./pictures/vest-navy.webp"),
      },
    ],
  },
];

/** What the shop page shows, two in a row: a model in one of its colours. */
export const SHELF = [
  { model: "firn", look: "steel" },
  { model: "col", look: "snow" },
  { model: "serac", look: "ice" },
  { model: "firn", look: "navy" },
  { model: "firn", look: "silver" },
  { model: "col", look: "navy" },
];

export const SIZES = ["XS", "S", "M", "L", "XL"];

export const BAG: BagLine[] = [
  { model: "firn", look: "steel", size: "M", count: 1 },
  { model: "serac", look: "ice", size: "S", count: 1 },
];

export const find = (model: string, look: string) => {
  const found = MODELS.find((item) => item.id === model) ?? MODELS[0];
  return { model: found, look: found.looks.find((item) => item.id === look) ?? found.looks[0] };
};
export const dollars = (amount: number) => `$${amount.toLocaleString("en-US")}`;
