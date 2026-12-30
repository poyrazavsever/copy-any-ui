import type { Light } from "./theme";

export const ROUTE = {
  from: { code: "LSV", city: "Lisvale" },
  to: { code: "ORN", city: "Orrin" },
  day: "Friday 4 June",
};

export type Flight = {
  id: string;
  number: string;
  leaves: string;
  lands: string;
  /** Doors open for boarding. */
  boards: string;
  gate: string;
  euros: number;
  light: Light;
  note?: string;
};

/** Every flight takes 2 h 35 min. */
export const LASTS = "2 h 35 min";
export const FLIGHTS: Flight[] = [
  {
    id: "f1",
    number: "VL 214",
    leaves: "07:05",
    lands: "09:40",
    boards: "06:30",
    gate: "B7",
    euros: 84,
    light: "morning",
  },
  {
    id: "f2",
    number: "VL 220",
    leaves: "13:20",
    lands: "15:55",
    boards: "12:45",
    gate: "B2",
    euros: 112,
    light: "day",
  },
  {
    id: "f3",
    number: "VL 236",
    leaves: "21:40",
    lands: "00:15",
    boards: "21:05",
    gate: "C4",
    euros: 69,
    light: "night",
    note: "lands Saturday",
  },
];

export const ROWS = 14;
export const LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
/** By the wings there is more room for legs, for a little more money. */
export const ROOMY = { row: 8, euros: 12 };
export const TAKEN = [
  "1A",
  "1B",
  "1E",
  "2C",
  "2D",
  "3A",
  "3B",
  "3C",
  "3F",
  "4D",
  "4E",
  "5B",
  "5C",
  "5F",
  "6A",
  "6D",
  "6E",
  "7B",
  "7F",
  "8C",
  "8D",
  "9A",
  "9B",
  "9C",
  "10E",
  "10F",
  "11A",
  "11D",
  "12B",
  "12C",
  "12F",
  "13D",
  "13E",
  "13F",
  "14A",
  "14B",
];

/** What is filled in when the app opens. */
export const CHOSEN = { flight: "f1", seat: "4A" };

export const extraFor = (seat: string) =>
  Number.parseInt(seat, 10) === ROOMY.row ? ROOMY.euros : 0;

export const placeOf = (seat: string) => {
  const letter = seat.slice(-1);
  return "AF".includes(letter) ? "Window" : "CD".includes(letter) ? "Aisle" : "Middle";
};
