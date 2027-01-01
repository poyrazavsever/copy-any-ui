import type { ImageSource } from "expo-image";

export type Photo = { id: string; what: string; source: ImageSource; ratio: number };

/** `ratio` is width by height of the file, so the crop knows how far it can move. */
export const PHOTOS: Photo[] = [
  {
    id: "harbour",
    what: "Red boat houses at a harbour",
    source: require("./pictures/harbour.webp"),
    ratio: 1,
  },
  {
    id: "lake",
    what: "A green mountain lake",
    source: require("./pictures/lake.webp"),
    ratio: 960 / 593,
  },
  {
    id: "jetty",
    what: "A wooden house on stilts in a lake",
    source: require("./pictures/jetty.webp"),
    ratio: 960 / 754,
  },
  {
    id: "poppies",
    what: "A field of poppies under a blue sky",
    source: require("./pictures/poppies.webp"),
    ratio: 720 / 960,
  },
  {
    id: "cliffs",
    what: "High cliffs above the sea",
    source: require("./pictures/cliffs.webp"),
    ratio: 960 / 593,
  },
  {
    id: "snow",
    what: "A lit cabin in the snow",
    source: require("./pictures/snow.webp"),
    ratio: 960 / 754,
  },
  {
    id: "coast",
    what: "A lighthouse in black dots",
    source: require("./pictures/coast.webp"),
    ratio: 960 / 640,
  },
  {
    id: "fog",
    what: "Dark firs in the fog",
    source: require("./pictures/fog.webp"),
    ratio: 960 / 640,
  },
];

/** `x` and `y` go from 0 to 1: which part of the photo is in the frame. */
export type Crop = { x: number; y: number; close: boolean };
export type Front = { photo: string; crop: Crop; border: boolean; words: string };
export const LINE = 26;

/** An A6 card: 148 by 105 millimetres. */
export const CARD = 148 / 105;
/** Letters that fit on the left half. A new line costs as much as an empty one. */
export const ROOM = 240;
const NEW_LINE = 18;
export const roomLeft = (text: string) =>
  ROOM - text.length - (text.split("\n").length - 1) * NEW_LINE;

export type Person = {
  id: string;
  name: string;
  /** Ready for the envelope: every country has its own order. The country comes last, in capitals. */
  address: string[];
  town: string;
  arrives: string;
};

/** SAMPLE DATA. Invented people; today is Monday, 7 June. */
export const PEOPLE: Person[] = [
  {
    id: "hanna",
    name: "Hanna Brandt",
    // Germany: street and number, then postcode and town.
    address: ["Lindenweg 14", "24937 Flensburg", "GERMANY"],
    town: "Flensburg",
    arrives: "Thu 10 June",
  },
  {
    id: "owen",
    name: "Owen Fairley",
    // United Kingdom: the number first, the town in capitals, the postcode on a line of its own.
    address: ["7 Mill Lane", "WHITBY", "YO21 3QL", "UNITED KINGDOM"],
    town: "Whitby",
    arrives: "Mon 14 June",
  },
  {
    id: "june",
    name: "June Okada",
    // United States: town, state and ZIP code on one line.
    address: ["218 Alder Street", "ASTORIA OR 97103", "UNITED STATES"],
    town: "Astoria",
    arrives: "Wed 16 June",
  },
];

/** The days of one card. The last one depends on how far it goes. */
export const stagesOf = (person: Person) => [
  { name: "Printed", day: "Mon 7 June" },
  { name: "Posted", day: "Tue 8 June" },
  { name: "On the way", day: "Wed 9 June" },
  { name: "In the letterbox", day: person.arrives },
];

/** One card with print and postage, in cents, to anywhere. */
export const PRICE = 290;
export const euros = (cents: number) => `€${(cents / 100).toFixed(2)}`;

export const SAMPLE: { front: Front; text: string } = {
  front: {
    photo: "harbour",
    crop: { x: 0.5, y: 0.52, close: false },
    border: true,
    words: "Nobody here is in a hurry",
  },
  text: "We rented the smallest of the red houses. It smells of tar and coffee. In the morning the whole harbour is flat like a plate. You would like it. Come in August?",
};
