import type { ImageSource } from "expo-image";
import type { RoomName } from "./theme";

export type Seat = {
  id: string;
  name: string;
  kind: "Chairs" | "Stools";
  about: string;
  price: number;
  /** Centimetres. The picture has the same shape. */
  wide: number;
  high: number;
  room: RoomName;
  /** Height of its tile on the shop page, for a tile width of 1. */
  tile: number;
  picture: ImageSource | number;
};
/** Seat id and how many of it. */
export type Saved = { id: string; count: number };

/** Replace with your own seats. The first half stands in the left column, the rest in the right. */
export const SEATS: Seat[] = [
  {
    id: "tub",
    name: "Tub",
    kind: "Chairs",
    about: "A deep armchair in wool, on a base that turns.",
    price: 690,
    wide: 92,
    high: 71,
    room: "pink",
    tile: 1.12,
    picture: require("./pictures/tub.webp"),
  },
  {
    id: "spoon",
    name: "Spoon",
    kind: "Chairs",
    about: "One bent piece of ash with a pale seat. Stacks four high.",
    price: 180,
    wide: 54,
    high: 80,
    room: "sky",
    tile: 1.58,
    picture: require("./pictures/spoon.webp"),
  },
  {
    id: "rung",
    name: "Rung",
    kind: "Stools",
    about: "Plain pine, four legs and a place for your feet.",
    price: 95,
    wide: 31,
    high: 65,
    room: "pistachio",
    tile: 1.58,
    picture: require("./pictures/rung.webp"),
  },
  {
    id: "wing",
    name: "Wing",
    kind: "Chairs",
    about: "A dining chair with a high back and soft sides.",
    price: 320,
    wide: 56,
    high: 96,
    room: "pistachio",
    tile: 1.58,
    picture: require("./pictures/wing.webp"),
  },
  {
    id: "drum",
    name: "Drum",
    kind: "Stools",
    about: "Two soft rings. Sit on it, or put your feet up.",
    price: 210,
    wide: 66,
    high: 40,
    room: "pink",
    tile: 1.12,
    picture: require("./pictures/drum.webp"),
  },
  {
    id: "perch",
    name: "Perch",
    kind: "Stools",
    about: "A mustard cushion on black oak, high enough for a counter.",
    price: 140,
    wide: 36,
    high: 62,
    room: "sky",
    tile: 1.58,
    picture: require("./pictures/perch.webp"),
  },
];

export const SAVED: Saved[] = [
  { id: "tub", count: 1 },
  { id: "spoon", count: 4 },
  { id: "rung", count: 2 },
];

export const find = (id: string) => SEATS.find((seat) => seat.id === id) ?? SEATS[0];
export const dollars = (amount: number) => `$${amount.toLocaleString("en-US")}`;
