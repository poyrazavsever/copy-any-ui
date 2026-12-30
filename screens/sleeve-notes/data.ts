import type { ArtName } from "./art";

export type Track = { title: string; seconds: number };
export type Album = {
  id: string;
  title: string;
  band: string;
  year: number;
  art: ArtName;
  /** How tall the sleeve stands in the hub, against its width. */
  tall: number;
  story: string[];
  tracks: Track[];
};

/** Replace with your own albums. Bands, songs and stories are made up. */
export const ALBUMS: Album[] = [
  {
    id: "seat",
    title: "Window Seat",
    band: "Paper Harbour",
    year: 2019,
    art: "moon",
    tall: 1.28,
    story: [
      "The four of them had one microphone and a train to catch. So they took the microphone on the train.",
      "Every song was sung between two stations, with the window open a hand wide. If you listen closely you can hear a trolley go by, and somebody asking for tea.",
    ],
    tracks: [
      { title: "Platform Nine", seconds: 194 },
      { title: "Tea, Two Sugars", seconds: 217 },
      { title: "Tunnel", seconds: 168 },
      { title: "Last Stop, Sleeping", seconds: 246 },
    ],
  },
  {
    id: "stairs",
    title: "Stairs Up",
    band: "Lumen Ott",
    year: 2022,
    art: "arches",
    tall: 0.96,
    story: [
      "Lumen moved into a flat on the sixth floor with no lift, and carried the piano up in eleven pieces.",
      "It never sounded right again. The record was written around the two keys that stick, which is why nobody can play it on a good piano.",
    ],
    tracks: [
      { title: "Eleven Pieces", seconds: 203 },
      { title: "The Sticky Key", seconds: 176 },
      { title: "Neighbour, Sorry", seconds: 221 },
    ],
  },
  {
    id: "field",
    title: "Field Trip",
    band: "The Slow Geese",
    year: 2016,
    art: "corner",
    tall: 1.02,
    story: [
      "Three teachers formed a band to have something to play at the summer fair. The fair was rained off.",
      "They played anyway, in the school kitchen, to nine people and a dog. This is that afternoon, start to finish, with the rain left in.",
    ],
    tracks: [
      { title: "Packed Lunch", seconds: 158 },
      { title: "Count the Children", seconds: 189 },
      { title: "Mud", seconds: 212 },
    ],
  },
  {
    id: "tent",
    title: "Low Tent",
    band: "Bram and Sorrel",
    year: 2021,
    art: "tent",
    tall: 1.34,
    story: [
      "They had planned a week of walking and got six days of fog. On the second day they stopped walking.",
      "Bram had a small guitar, Sorrel had a tin cup. The whole record fits inside a tent, and it sounds like it: close, dry, and a little cold in the feet.",
    ],
    tracks: [
      { title: "Fog Again", seconds: 207 },
      { title: "Tin Cup", seconds: 143 },
      { title: "Six Days", seconds: 262 },
      { title: "Boots Outside", seconds: 185 },
    ],
  },
  {
    id: "tide",
    title: "Half Tide",
    band: "Nour Halden",
    year: 2018,
    art: "halves",
    tall: 1.24,
    story: [
      "Nour worked nights at a ferry office and wrote one line on each ticket that came back.",
      "By spring there was a shoebox of them. She laid the tickets out on the floor, moved them around for a week, and sang them in the order they ended up.",
    ],
    tracks: [
      { title: "Return Ticket", seconds: 199 },
      { title: "Night Desk", seconds: 231 },
      { title: "Shoebox", seconds: 174 },
    ],
  },
  {
    id: "leaf",
    title: "Second Leaf",
    band: "Orchard Radio",
    year: 2023,
    art: "leaf",
    tall: 1,
    story: [
      "The first version was finished, mixed and lost on a bus. Nobody had a copy.",
      "They gave themselves one weekend to play it again from memory. Half the words came out different, and they all agree the new ones are better.",
    ],
    tracks: [
      { title: "Lost Property", seconds: 182 },
      { title: "From Memory", seconds: 225 },
      { title: "Better Words", seconds: 208 },
    ],
  },
];

/** Where the app opens: which album is playing, and which songs were kept before. */
export const FIRST = { album: "seat", now: { track: 1, at: 74, playing: true } };
export const KEPT = ["seat/1", "tide/2"];

export const songId = (album: string, track: number) => `${album}/${track}`;
export const albumOf = (id: string) => ALBUMS.find((album) => album.id === id);
