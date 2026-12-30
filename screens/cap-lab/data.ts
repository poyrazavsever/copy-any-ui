import type { ImageSource } from "expo-image";
import { colors } from "./theme";

export type Cloth = { id: string; name: string; extra: number; shade: ImageSource | number };
export type Dye = {
  id: string;
  name: string;
  cap: string;
  /** What you can read on the cap colour. */
  onCap: string;
  thread: string;
  ground: string;
  onGround: string;
};
export type CapDesign = { cloth: string; dye: string; word: string; size: string };

/** The pictures hold only folds and seams, as black with transparency. The colour lies under them. */
export const SHAPE = require("./pictures/shape.webp");
export const CLOTHS: Cloth[] = [
  { id: "twill", name: "Twill", extra: 0, shade: require("./pictures/twill.webp") },
  { id: "corduroy", name: "Corduroy", extra: 4, shade: require("./pictures/corduroy.webp") },
  { id: "linen", name: "Linen", extra: 4, shade: require("./pictures/linen.webp") },
  { id: "suede", name: "Suede", extra: 12, shade: require("./pictures/suede.webp") },
];

const { ink, white } = colors;
const dye = (
  name: string,
  cap: string,
  onCap: string,
  thread: string,
  ground: string,
  onGround: string,
): Dye => ({ id: name.toLowerCase(), name, cap, onCap, thread, ground, onGround });

/** name, cap, text on the cap, thread, ground, text on the ground */
export const DYES: Dye[] = [
  dye("Tomato", "#CF4027", white, "#FCE9C9", "#F6C544", ink),
  dye("Mustard", "#EFB334", ink, "#21406E", "#2B5C8F", white),
  dye("Pine", "#2D6552", white, "#F8CBD2", "#F3A9B7", ink),
  dye("Sky", "#86BAE3", ink, "#FFFFFF", "#D94F2B", ink),
  dye("Cream", "#F2ECDF", ink, "#CF4027", "#3C7A5B", white),
  dye("Plum", "#6D3354", white, "#F6D79C", "#B7D3E9", ink),
  dye("Navy", "#2C3A55", white, "#93D3B1", "#8CCBA8", ink),
  dye("Pink", "#F2A8B8", ink, "#7D2340", "#7D2840", white),
];

/** Centimetres around the head. */
export const SIZES = ["55", "57", "59", "61"];
export const WORDS = ["Slow", "Hello", "Sunday"];
export const BASE = 38;
export const WORD_PRICE = 6;
export const LONGEST = 6;

/** What is on the table when the app opens. */
export const FIRST: CapDesign = { cloth: "corduroy", dye: "tomato", word: "SLOW", size: "57" };

export const look = (design: CapDesign) => {
  const cloth = CLOTHS.find((item) => item.id === design.cloth) ?? CLOTHS[0];
  const color = DYES.find((item) => item.id === design.dye) ?? DYES[0];
  const plain = BASE + cloth.extra;
  return { cloth, dye: color, plain, total: plain + (design.word ? WORD_PRICE : 0) };
};
