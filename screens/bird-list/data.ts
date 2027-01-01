import { LARGE } from "./shapes-large";
import { SMALL } from "./shapes-small";

export const SHAPES = { ...SMALL, ...LARGE };
export type BirdId = keyof typeof SHAPES;

export type Bird = {
  id: BirdId;
  name: string;
  size: string;
  /** Three things to look for. */
  look: [string, string, string];
  /** First and last month it is here, 0 to 11. */
  here: [number, number];
  /** How tall it stands on the wire of the year page; little ones a bit too big, so you can see them. */
  wire: number;
};

/** Twelve kinds of gardens and lakes in western and middle Europe. */
export const BIRDS: Bird[] = [
  {
    id: "robin",
    name: "Robin",
    size: "14 cm from bill to tail",
    look: ["Orange face and breast", "Thin legs, stands upright", "Sings in autumn and winter too"],
    here: [0, 11],
    wire: 29,
  },
  {
    id: "bluetit",
    name: "Blue tit",
    size: "12 cm from bill to tail",
    look: ["Blue cap over a white face", "Dark line through the eye", "Hangs upside down to eat"],
    here: [0, 11],
    wire: 27,
  },
  {
    id: "wren",
    name: "Wren",
    size: "9 to 10 cm from bill to tail",
    look: ["Small, round and brown", "Short tail held straight up", "Very loud for its size"],
    here: [0, 11],
    wire: 24,
  },
  {
    id: "goldfinch",
    name: "Goldfinch",
    size: "13 cm from bill to tail",
    look: [
      "Red face, black and white head",
      "Gold bar on a black wing",
      "Picks seeds from thistles",
    ],
    here: [0, 11],
    wire: 28,
  },
  {
    id: "blackbird",
    name: "Blackbird",
    size: "25 cm from bill to tail",
    look: [
      "Male all black, yellow bill and eye ring",
      "Female dark brown",
      "Runs over the lawn, stops and listens",
    ],
    here: [0, 11],
    wire: 31,
  },
  {
    id: "pigeon",
    name: "Woodpigeon",
    size: "41 cm from bill to tail",
    look: ["White patch on the neck", "Pink breast, grey back", "Wings clap when it takes off"],
    here: [0, 11],
    wire: 35,
  },
  {
    id: "magpie",
    name: "Magpie",
    size: "45 cm, half of it tail",
    look: ["Black and white", "Blue and green shine in the sun", "Very long tail"],
    here: [0, 11],
    wire: 34,
  },
  {
    id: "swallow",
    name: "Barn swallow",
    size: "18 cm with the tail",
    look: ["Dark red throat", "Long forked tail", "Catches insects in the air"],
    here: [3, 8],
    wire: 31,
  },
  {
    id: "kingfisher",
    name: "Kingfisher",
    size: "16 to 17 cm from bill to tail",
    look: [
      "Bright blue back, orange belly",
      "Long bill, short tail",
      "Flies fast and low over water",
    ],
    here: [0, 11],
    wire: 27,
  },
  {
    id: "mallard",
    name: "Mallard",
    size: "50 to 65 cm from bill to tail",
    look: [
      "Male with green head, white ring",
      "Female brown and streaked",
      "Blue patch in the wing",
    ],
    here: [0, 11],
    wire: 36,
  },
  {
    id: "coot",
    name: "Coot",
    size: "37 cm from bill to tail",
    look: ["Black with a white bill and forehead", "Red eye", "Jumps a little before it dives"],
    here: [0, 11],
    wire: 34,
  },
  {
    id: "heron",
    name: "Grey heron",
    size: "Stands about 95 cm tall",
    look: [
      "Long neck, black stripe over the eye",
      "Waits in shallow water",
      "Flies with its neck folded",
    ],
    here: [0, 11],
    wire: 54,
  },
];

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const TODAY = { month: 9, text: "24 October" };
export const PLACES = ["Garden", "Feeder", "Lake", "Wood"];

export type Note = {
  id: number;
  bird: BirdId;
  month: number;
  heard: boolean;
  count: number;
  place: string;
};

const note = (id: number, month: number, bird: BirdId, place: string, count = 1, heard = false) =>
  ({ id, month, bird, place, count, heard }) satisfies Note;

/** What you saw this year so far, sample data. */
export const NOTES: Note[] = [
  note(1, 0, "robin", "Garden"),
  note(2, 0, "blackbird", "Garden", 2),
  note(3, 0, "bluetit", "Feeder", 4),
  note(4, 1, "mallard", "Lake", 6),
  note(5, 1, "coot", "Lake", 3),
  note(6, 2, "wren", "Garden", 1, true),
  note(7, 2, "heron", "Lake"),
  note(8, 2, "blackbird", "Garden"),
  note(9, 3, "swallow", "Lake", 2),
  note(10, 3, "goldfinch", "Garden", 3),
  note(11, 4, "magpie", "Garden", 2),
  note(12, 4, "robin", "Wood", 1, true),
  note(13, 4, "swallow", "Lake", 8),
  note(14, 5, "goldfinch", "Garden", 2),
  note(15, 5, "pigeon", "Wood"),
  note(16, 6, "coot", "Lake", 5),
  note(17, 6, "swallow", "Lake", 12),
  note(18, 7, "bluetit", "Garden", 2),
  note(19, 8, "mallard", "Lake", 9),
  note(20, 8, "heron", "Lake"),
  note(21, 9, "robin", "Garden"),
  note(22, 9, "pigeon", "Garden", 2),
];

export const birdOf = (id: BirdId) => BIRDS.find((one) => one.id === id) ?? (BIRDS[0] as Bird);

/** "January, May and October" */
export const list = (words: string[]) =>
  words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
