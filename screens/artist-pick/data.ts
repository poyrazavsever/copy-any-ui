import type { ImageSource } from "expo-image";

export type Shape = "circle" | "arch" | "square";
export type Artist = {
  id: string;
  name: string;
  shape: Shape;
  /** A cut-out on a clear ground; the size keeps its proportions. */
  photo: ImageSource;
  ratio: number;
  songs: { title: string; seconds: number }[];
};

/** Replace with your own artists. The names and songs are made up, the people are generated. */
export const ARTISTS: Artist[] = [
  {
    id: "haru",
    name: "Haru Endo",
    shape: "circle",
    photo: require("./pictures/b1.webp"),
    ratio: 400 / 379,
    songs: [
      { title: "Quiet Engine", seconds: 192 },
      { title: "Nine Floors Up", seconds: 214 },
    ],
  },
  {
    id: "dagny",
    name: "Dagny Voll",
    shape: "arch",
    photo: require("./pictures/t1.webp"),
    ratio: 394 / 387,
    songs: [
      { title: "Cold Orange", seconds: 176 },
      { title: "Say It Slower", seconds: 233 },
    ],
  },
  {
    id: "rafe",
    name: "Rafe Aldana",
    shape: "square",
    photo: require("./pictures/t3.webp"),
    ratio: 400 / 383,
    songs: [
      { title: "Front Porch Radio", seconds: 201 },
      { title: "Loose Change", seconds: 168 },
    ],
  },
  {
    id: "edie",
    name: "Edie Marsh",
    shape: "arch",
    photo: require("./pictures/c1.webp"),
    ratio: 400 / 392,
    songs: [
      { title: "Two Spoons", seconds: 187 },
      { title: "Good Shoes", seconds: 205 },
    ],
  },
  {
    id: "abel",
    name: "Abel Tandoh",
    shape: "square",
    photo: require("./pictures/t2.webp"),
    ratio: 400 / 371,
    songs: [
      { title: "Long Division", seconds: 226 },
      { title: "Sunday Suit", seconds: 199 },
    ],
  },
  {
    id: "wren",
    name: "Wren Ito",
    shape: "circle",
    photo: require("./pictures/c4.webp"),
    ratio: 307 / 380,
    songs: [
      { title: "Paper Moonlight", seconds: 183 },
      { title: "Leave the Hall On", seconds: 218 },
    ],
  },
];

/** How many people make a mix. */
export const FULL = 3;
/** The app opens with two picked; the third completes the sample mix. */
export const PICKED = ["dagny", "abel"];
export const SAMPLE_MIX = [...PICKED, "rafe"];

export const artist = (id: string) => ARTISTS.find((one) => one.id === id);

export type Track = { artist: Artist; title: string; seconds: number };

/** First everyone's first song, then everyone's second. */
export function mixOf(ids: string[]): Track[] {
  const people = ids.flatMap((id) => artist(id) ?? []);
  return [0, 1].flatMap((round) =>
    people.flatMap((one) => {
      const song = one.songs[round];
      return song ? [{ artist: one, ...song }] : [];
    }),
  );
}
