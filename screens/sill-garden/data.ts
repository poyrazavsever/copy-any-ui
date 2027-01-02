import type { ImageSource } from "expo-image";

export type Plant = {
  id: string;
  name: string;
  /** How it is called in a sentence: "the fern". */
  short: string;
  picture: ImageSource;
  /** Where the leaves sit: left, top, width and height in pot widths, from the middle of the rim. */
  leaves: [number, number, number, number];
  /** Days between two waterings, and days since the last one. */
  every: number;
  since: number;
  ml: number;
  light: string;
  soil: string;
  pets: string;
  yellow: string;
};

/** On the window sill, from left to right. */
export const SUNNY: Plant[] = [
  {
    id: "aloe",
    name: "Aloe",
    short: "aloe",
    picture: require("./pictures/aloe.webp"),
    leaves: [-1.413, -1.471, 2.562, 1.502],
    every: 21,
    since: 12,
    ml: 200,
    light: "Sun, right at the glass",
    soil: "Dry all the way down before you water",
    pets: "Poisonous to cats and dogs",
    yellow:
      "Yellow and soft means too much water. Let the soil dry out fully and wait another week.",
  },
  {
    id: "pilea",
    name: "Pilea",
    short: "pilea",
    picture: require("./pictures/pilea.webp"),
    leaves: [-0.856, -1.662, 1.556, 1.644],
    every: 7,
    since: 7,
    ml: 150,
    light: "Bright, but no burning midday sun",
    soil: "Dry on top before you water",
    pets: "Safe for cats and dogs",
    yellow: "One old leaf at the bottom is normal. Several at once mean the soil stays too wet.",
  },
  {
    id: "monstera",
    name: "Monstera",
    short: "monstera",
    picture: require("./pictures/monstera.webp"),
    leaves: [-1.591, -1.925, 3.044, 2.289],
    every: 9,
    since: 5,
    ml: 400,
    light: "Bright, but no burning midday sun",
    soil: "Dry two finger joints down",
    pets: "Poisonous to cats and dogs",
    yellow: "Most often too much water. Tip out what stands under the pot and wait longer.",
  },
];

/** On the shelf below, out of the sun. */
export const SHADY: Plant[] = [
  {
    id: "fern",
    name: "Boston fern",
    short: "fern",
    picture: require("./pictures/fern.webp"),
    leaves: [-1.257, -1.626, 2.308, 2.201],
    every: 4,
    since: 4,
    ml: 250,
    light: "Soft light, never direct sun",
    soil: "Always a little damp",
    pets: "Safe for cats and dogs",
    yellow: "Usually dry air or dry soil. Move it away from the heater and water a day sooner.",
  },
  {
    id: "lily",
    name: "Peace lily",
    short: "peace lily",
    picture: require("./pictures/lily.webp"),
    leaves: [-1.176, -2.091, 2.208, 2.1],
    every: 7,
    since: 8,
    ml: 300,
    light: "Soft light, away from the window",
    soil: "Dry on top before you water",
    pets: "Poisonous to cats and dogs",
    yellow: "One old leaf on the outside is normal, cut it off low. Many at once mean wet roots.",
  },
  {
    id: "palm",
    name: "Parlour palm",
    short: "palm",
    picture: require("./pictures/palm.webp"),
    leaves: [-1.468, -1.811, 2.323, 1.802],
    every: 10,
    since: 7,
    ml: 250,
    light: "Soft light, a dim corner is fine",
    soil: "Dry on top before you water",
    pets: "Safe for cats and dogs",
    yellow: "Too much sun, or roots that stand in water. Check the pot before you move it.",
  },
];

export const PLANTS = [...SUNNY, ...SHADY];

/** Today is Thursday 14 May. Every day in the app is counted from here. */
const TODAY = { weekday: 3, date: 14, month: "May" };
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export const weekday = (away: number) => WEEKDAYS[(TODAY.weekday + away + 21) % 7] ?? "";
export const date = (away: number) => `${TODAY.date + away} ${TODAY.month}`;

/** "tomorrow", "on Sunday" or "in 9 days". */
export const when = (away: number) =>
  away === 1 ? "tomorrow" : away < 7 ? `on ${weekday(away)}` : `in ${away} days`;

export type Job = {
  id: string;
  /** Days from today. */
  day: number;
  plant: string;
  title: string;
  note: string;
  water?: boolean;
};

/** The next seven days. Watering today is the same job as holding the plant on the sill. */
export const JOBS: Job[] = [
  { id: "fern", day: 0, plant: "fern", title: "Water the fern", note: "250 ml", water: true },
  { id: "lily", day: 0, plant: "lily", title: "Water the peace lily", note: "300 ml", water: true },
  { id: "pilea", day: 0, plant: "pilea", title: "Water the pilea", note: "150 ml", water: true },
  {
    id: "turn",
    day: 1,
    plant: "pilea",
    title: "Turn the pilea",
    note: "It leans to the light",
  },
  {
    id: "wipe",
    day: 2,
    plant: "monstera",
    title: "Wipe the monstera",
    note: "A damp cloth, both sides of each leaf",
  },
  { id: "palm", day: 3, plant: "palm", title: "Water the palm", note: "250 ml", water: true },
  { id: "fern-2", day: 4, plant: "fern", title: "Water the fern", note: "250 ml", water: true },
  {
    id: "monstera",
    day: 4,
    plant: "monstera",
    title: "Water the monstera",
    note: "400 ml",
    water: true,
  },
  {
    id: "snip",
    day: 6,
    plant: "lily",
    title: "Snip the peace lily",
    note: "Cut old flowers off low on the stem",
  },
];

/** A plant on its day or past it, that had nothing yet today. */
export const isThirsty = (plant: Plant, watered: string[]) =>
  plant.since >= plant.every && !watered.includes(plant.id);

/** Days until it needs water again. */
export const daysLeft = (plant: Plant, watered: string[]) =>
  watered.includes(plant.id) ? plant.every : Math.max(0, plant.every - plant.since);

/** How damp the soil is, 0 to 1. */
export const damp = (plant: Plant, watered: string[]) => daysLeft(plant, watered) / plant.every;
