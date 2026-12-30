import { colors } from "./theme";

export type MateId = "dune" | "fern" | "kobb" | "pip" | "rusk";
export type Mate = {
  id: MateId;
  name: string;
  about: string;
  picture: number;
  /** The colour behind them on the crew page, dark enough for cream text. */
  ground: string;
  /** The sun behind them on the quest page. */
  sun: string;
};

export const CREW: Mate[] = [
  {
    id: "dune",
    name: "Dune",
    about: "Slow, warm, always gets there.",
    picture: require("./pictures/dune.webp"),
    ground: "#7A2331",
    sun: colors.orange,
  },
  {
    id: "fern",
    name: "Fern",
    about: "Stops to look at every leaf.",
    picture: require("./pictures/fern.webp"),
    ground: "#1D5140",
    sun: colors.orange,
  },
  {
    id: "kobb",
    name: "Kobb",
    about: "Draws the map along the way.",
    picture: require("./pictures/kobb.webp"),
    ground: "#1B2A78",
    sun: colors.orange,
  },
  {
    id: "pip",
    name: "Pip",
    about: "Reads every sign twice.",
    picture: require("./pictures/pip.webp"),
    ground: "#6A4300",
    sun: colors.orange,
  },
  {
    id: "rusk",
    name: "Rusk",
    about: "Captain of a very small boat.",
    picture: require("./pictures/rusk.webp"),
    ground: "#5E2440",
    sun: colors.cream,
  },
];

/** Each quest is a few small things to do for real. */
export const QUESTS = [
  {
    name: "Reach the far lighthouse",
    steps: [
      "Walk 2,000 steps",
      "Drink a glass of water",
      "Call someone you miss",
      "Read ten pages",
      "Stretch for five minutes",
    ],
  },
  {
    name: "Cross the quiet forest",
    steps: [
      "Leave your phone in a drawer",
      "Cook something green",
      "Take the stairs",
      "Write three lines",
      "Be in bed by eleven",
    ],
  },
];

export const STARS_PER_STEP = 40;
export const YOU = { stars: 480, mate: "dune" as MateId, step: 2 };

/** The others on this week's ranking. */
export const FRIENDS: { name: string; stars: number; mate: MateId }[] = [
  { name: "Anouk", stars: 640, mate: "fern" },
  { name: "Idris", stars: 550, mate: "kobb" },
  { name: "Sanne", stars: 430, mate: "pip" },
  { name: "Teo", stars: 310, mate: "rusk" },
];
