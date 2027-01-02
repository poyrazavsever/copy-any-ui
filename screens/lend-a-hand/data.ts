import { colors } from "./theme";

export type Kind = "shopping" | "plants" | "bulb" | "carrying";
/** `ask` starts the request, `hand` ends "You asked for help with ...". */
export const KINDS: { id: Kind; name: string; ask: string; hand: string }[] = [
  { id: "shopping", name: "Shopping", ask: "The shopping", hand: "the shopping" },
  { id: "plants", name: "Plants", ask: "The plants", hand: "the plants" },
  { id: "bulb", name: "Bulb", ask: "A light bulb", hand: "a light bulb" },
  { id: "carrying", name: "Carrying", ask: "Carrying", hand: "carrying" },
];

export const UNTIL = ["6 pm", "8 pm", "Tomorrow", "Friday"];
export const LONG = ["10 min", "20 min", "30 min", "1 hour"];
/** "by Tomorrow" reads wrong in the middle of a sentence; weekdays keep their capital. */
export const inLine = (until: string) => (until === "Tomorrow" ? "tomorrow" : until);

export const STREET = "Fern Street";

/** Shape and colours of a house; `high` is for a width of 100. */
export type HouseLook = {
  number: number;
  name: string;
  roof: "round" | "gable" | "flat" | "bell";
  high: number;
  wall: string;
  top: string;
  shutter: string;
  door: string;
};

const { white, cream, brick, brickDark, skyDeep, ink } = colors;
export const HOUSES: HouseLook[] = [
  {
    number: 1,
    name: "Ruben",
    roof: "bell",
    high: 216,
    wall: cream,
    top: cream,
    shutter: skyDeep,
    door: skyDeep,
  },
  {
    number: 3,
    name: "Nora",
    roof: "gable",
    high: 238,
    wall: brick,
    top: brick,
    shutter: white,
    door: ink,
  },
  {
    number: 5,
    name: "Ilse",
    roof: "flat",
    high: 206,
    wall: white,
    top: skyDeep,
    shutter: brick,
    door: brick,
  },
  {
    number: 7,
    name: "You",
    roof: "round",
    high: 230,
    wall: skyDeep,
    top: skyDeep,
    shutter: white,
    door: brickDark,
  },
  {
    number: 9,
    name: "Anouk",
    roof: "gable",
    high: 212,
    wall: white,
    top: white,
    shutter: brick,
    door: ink,
  },
  {
    number: 11,
    name: "Tomas",
    roof: "bell",
    high: 236,
    wall: brick,
    top: brick,
    shutter: cream,
    door: skyDeep,
  },
  {
    number: 13,
    name: "Per",
    roof: "flat",
    high: 210,
    wall: cream,
    top: brick,
    shutter: skyDeep,
    door: brick,
  },
];
/** Your own house number. */
export const HOME = 7;

/** One request in a window. `says` is the headline, `deed` the line on your own list. */
export type Need = {
  house: number;
  kind: Kind;
  says: string;
  deed: string;
  until: string;
  long: string;
};
/** In the order they are due. Today is Tuesday 12 May. */
export const NEEDS: Need[] = [
  {
    house: 3,
    kind: "shopping",
    says: "Nora needs milk, bread and six eggs",
    deed: "Milk, bread and six eggs for Nora",
    until: "6 pm",
    long: "20 min",
  },
  {
    house: 1,
    kind: "plants",
    says: "Ruben needs the tomatoes watered",
    deed: "Water the tomatoes for Ruben",
    until: "8 pm",
    long: "10 min",
  },
  {
    house: 9,
    kind: "bulb",
    says: "Anouk needs a new bulb in the hall",
    deed: "Change the hall bulb for Anouk",
    until: "Tomorrow",
    long: "10 min",
  },
  {
    house: 11,
    kind: "carrying",
    says: "Tomas needs a table carried upstairs",
    deed: "Carry a table up with Tomas",
    until: "Thursday",
    long: "30 min",
  },
];
/** House numbers you already said yes to. */
export const PROMISED = [11];

export type Past = { day: string; text: string };
/** Newest first. */
export const KEPT: Past[] = [
  { day: "Sat 9 May", text: "Watered the plants for Ilse" },
  { day: "Mon 4 May", text: "Posted a parcel for Per" },
];
export const CAME_BACK: Past[] = [
  { day: "Sun 10 May", text: "Ilse brought a jar of plum jam" },
  { day: "Thu 7 May", text: "Anouk fixed the garden gate" },
  { day: "Sat 2 May", text: "Nora took in a parcel" },
];

export type Draft = { kind?: Kind; until?: string; long?: string; note: string };
/** What the ask page shows when it is opened on its own. */
export const DRAFT: Draft = {
  kind: "shopping",
  until: "6 pm",
  long: "20 min",
  note: "Two bags from the corner shop",
};
export const EMPTY: Draft = { note: "" };
