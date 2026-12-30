import type { ImageSource } from "expo-image";

export const PLACE = {
  name: "Fernmere",
  dates: "Friday 8 to Sunday 10 October",
  text: "A still green lake with one old boathouse. The road ends here, so evenings are very quiet.",
  facts: [
    { value: "14 km", word: "round the lake" },
    { value: "12°", word: "in the water" },
    { value: "18:40", word: "sunset" },
  ],
  picture: require("./pictures/lake.webp") as ImageSource,
};

export type Item = { id: string; name: string; grams: number };
export type Walk = { id: string; name: string; facts: string; picture: ImageSource; extra: Item };

/** Each walk needs one thing more in the bag. */
export const WALKS: Walk[] = [
  {
    id: "forest",
    name: "The forest path",
    facts: "6 km, about 2 hours",
    picture: require("./pictures/forest.webp"),
    extra: { id: "torch", name: "Head torch", grams: 110 },
  },
  {
    id: "river",
    name: "Down to the river",
    facts: "9 km, about 3 hours",
    picture: require("./pictures/river.webp"),
    extra: { id: "sandals", name: "Sandals for wet stones", grams: 480 },
  },
];

export const ITEMS: Item[] = [
  { id: "boots", name: "Walking boots", grams: 1200 },
  { id: "jacket", name: "Rain jacket", grams: 380 },
  { id: "jumper", name: "Wool jumper", grams: 520 },
  { id: "socks", name: "Two pairs of socks", grams: 180 },
  { id: "swim", name: "Swimming things", grams: 210 },
  { id: "towel", name: "Towel", grams: 340 },
  { id: "flask", name: "Flask for tea", grams: 420 },
  { id: "map", name: "Paper map", grams: 60 },
];

/** What is filled in when the app opens. */
export const START = { walk: "forest", packed: ["boots", "jacket", "map"] };

/** 1640 becomes 1.6 kg */
export const weight = (grams: number) =>
  grams < 1000 ? `${grams} g` : `${(grams / 1000).toFixed(1)} kg`;
