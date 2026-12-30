import type { ImageSource } from "expo-image";

export type Shell = { id: string; name: string; picture: ImageSource | number };

/** The one thing on sale, and how the line behaves. Replace the line with news from your server. */
export const DROP = {
  word: "Squall",
  about: "Three-layer rain shell. 180 made.",
  price: "$320",
  colors: [
    { id: "mist", name: "Mist", picture: require("./pictures/mist.webp") },
    { id: "navy", name: "Navy", picture: require("./pictures/navy.webp") },
  ] as Shell[],
  sizes: ["S", "M", "L", "XL"],
  /** Seconds until nobody else can join. */
  closesIn: 702,
  /** How many people are ahead of you, step by step. */
  ahead: [48, 41, 36, 28, 21, 15, 9, 5, 2, 0],
  stepMs: 1500,
  /** Seconds the jacket is held for you. */
  heldFor: 300,
};

export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
