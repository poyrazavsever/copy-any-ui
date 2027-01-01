import { colors } from "./theme";

export type ClientId = "ahlgren" | "berg" | "roos" | "school" | "dahl";
export type Client = {
  id: ClientId;
  name: string;
  work: string;
  /** Euros for an hour. */
  rate: number;
  ground: string;
  words: string;
};

export const CLIENTS: Client[] = [
  {
    id: "ahlgren",
    name: "Ahlgren",
    work: "Kitchen doors",
    rate: 54,
    ground: colors.ink,
    words: colors.white,
  },
  {
    id: "berg",
    name: "Berg",
    work: "Oak stairs",
    rate: 60,
    ground: "#2C5F8C",
    words: colors.white,
  },
  { id: "roos", name: "Roos", work: "Window seat", rate: 48, ground: "#8DBBD8", words: colors.ink },
  {
    id: "school",
    name: "School",
    work: "Library shelves",
    rate: 57,
    ground: "#F3C76B",
    words: colors.ink,
  },
  {
    id: "dahl",
    name: "Dahl",
    work: "Garden gate",
    rate: 66,
    ground: "#55707A",
    words: colors.white,
  },
];
export const clientOf = (id: Who): Client | undefined => CLIENTS.find((one) => one.id === id);

export type Who = ClientId | "break";
/** One length of work. Times are minutes since midnight, always on five minutes. */
export type Piece = { id: number; who: Who; start: number; end: number };
/** The clock that runs: for whom, and the second of the day it was started. */
export type Running = { who: ClientId; from: number };

/** The working day on the tape: seven to six. */
export const DAY = { name: "Thursday 12 March", from: 7 * 60, to: 18 * 60 };
/** Seconds since midnight when the sample opens. Use the real clock in your app. */
export const NOW = (14 * 60 + 12) * 60 + 40;

export const PIECES: Piece[] = [
  { id: 1, who: "ahlgren", start: 435, end: 585 },
  { id: 2, who: "berg", start: 585, end: 690 },
  { id: 3, who: "roos", start: 735, end: 780 },
];
export const RUNNING: Running = { who: "school", from: 13 * 3600 };

/** Minutes of Monday to Wednesday, already put right. Today is added from the tape. */
export const EARLIER: Record<ClientId, number> = {
  ahlgren: 450,
  berg: 345,
  roos: 120,
  school: 270,
  dahl: 195,
};

export const STEP = 5;
export const round = (minutes: number) => Math.round(minutes / STEP) * STEP;
const two = (n: number) => `${n}`.padStart(2, "0");
/** 435 → "7:15"; the same for a time of day and a length. */
export const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${two(Math.round(minutes) % 60)}`;
export const withSeconds = (seconds: number) =>
  `${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}:${two(seconds % 60)}`;
/** In cents. Five minutes are a twelfth of an hour, so every rate comes out even. */
export const money = (minutes: number, rate: number) => Math.round((minutes * rate * 100) / 60);
export const euros = (cents: number) =>
  `€${(cents / 100).toFixed(2)}`.replace(/(\d)(?=(\d{3})+\.)/g, "$1,");

/** Holes of a quarter of an hour or more between two pieces. */
export function gaps(pieces: Piece[], until: number) {
  const found: { start: number; end: number }[] = [];
  let at = pieces[0]?.start ?? until;
  for (const piece of pieces) {
    if (piece.start - at >= 15) found.push({ start: at, end: piece.start });
    at = Math.max(at, piece.end);
  }
  if (until - at >= 15) found.push({ start: at, end: until });
  return found;
}
