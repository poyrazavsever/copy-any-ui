import type { ImageSource } from "expo-image";

export type Track = { title: string; seconds: number };
export type RecordInfo = {
  id: string;
  title: string;
  band: string;
  cover: ImageSource;
  /** What the musician plays on it. */
  part: string;
  tracks: Track[];
};

/** Replace with your own records. Bands, songs and people are made up. */
export const RECORDS: RecordInfo[] = [
  {
    id: "wood",
    title: "Good Wood",
    band: "Hasumi Trio",
    cover: require("./pictures/bass.webp"),
    part: "Double bass",
    tracks: [
      { title: "Slow Elevator", seconds: 312 },
      { title: "Four Strings Home", seconds: 268 },
      { title: "The Landlord Knocks", seconds: 237 },
      { title: "Varnish", seconds: 344 },
    ],
  },
  {
    id: "circle",
    title: "One Light On",
    band: "The Cellar Count",
    cover: require("./pictures/drums.webp"),
    part: "Double bass",
    tracks: [
      { title: "After the Last Table", seconds: 291 },
      { title: "Brushes", seconds: 224 },
      { title: "Coat Check Blues", seconds: 356 },
    ],
  },
  {
    id: "wires",
    title: "Loose Wires",
    band: "Pell and Hasumi",
    cover: require("./pictures/synth.webp"),
    part: "Electric bass",
    tracks: [
      { title: "Patch Eleven", seconds: 402 },
      { title: "Warm Up the Valves", seconds: 255 },
      { title: "Short Circuit Waltz", seconds: 218 },
    ],
  },
  {
    id: "empty",
    title: "Empty Room",
    band: "Odile Farrant Four",
    cover: require("./pictures/stage.webp"),
    part: "Double bass",
    tracks: [
      { title: "Soundcheck", seconds: 147 },
      { title: "Nobody in Row One", seconds: 329 },
      { title: "Lights, Please", seconds: 283 },
      { title: "Load Out", seconds: 206 },
    ],
  },
];

/** The person is generated, the life is invented. */
export const MUSICIAN = {
  first: "Ren",
  last: "Hasumi",
  photo: require("./pictures/portrait.webp") as ImageSource,
  about: [
    "Ren started on the cello, grew too tall for the school orchestra's chairs, and was handed a bass so he could stand.",
    "He plays with his eyes closed and few notes. Bands call him when a song has too much in it. He keeps the same instrument he learned on, and has never fixed the dent.",
  ],
};

/** Where the app opens: the first record, second song. */
export const FIRST = { record: 0, now: { track: 1, at: 96, playing: true } };
