/** Two to four people. The first one is you. */
export const PLAYERS = [
  { id: "you", name: "You" },
  { id: "edda", name: "Edda" },
  { id: "tomas", name: "Tomas" },
];

/** Strokes on each hole, in the order they were played. */
export type Scores = Record<string, (number | undefined)[]>;
export const SCORES: Scores = {
  you: [5, 4, 4, 5, 5, 3],
  edda: [4, 3, 6, 4, 5, 3],
  tomas: [5, 3, 5, 6, 5, 4],
};

/** How your strokes came about: putts on the green, and strokes added for balls in the water. */
export type Detail = { putts: number; water: number };
export const DETAILS: (Detail | undefined)[] = [
  { putts: 2, water: 0 },
  { putts: 3, water: 0 },
  { putts: 1, water: 0 },
  { putts: 2, water: 1 },
  { putts: 3, water: 0 },
  { putts: 2, water: 0 },
];

/** The hole you stand on now. */
export const NOW = 7;

/** Your bag, and how far you hit each club in metres. Longest first. */
export const CLUBS = [
  { name: "Driver", metres: 205 },
  { name: "3 wood", metres: 185 },
  { name: "Hybrid", metres: 165 },
  { name: "5 iron", metres: 150 },
  { name: "7 iron", metres: 130 },
  { name: "9 iron", metres: 110 },
  { name: "Wedge", metres: 85 },
  { name: "Sand", metres: 50 },
];

/** A good driver with the wind. The aim goes no further. */
export const REACH = 215;

/** Your longest hit today. Without places it went from the tee towards the first turn. */
type Place = { x: number; y: number };
export type Hit = { hole: number; metres: number; club: string; from?: Place; to?: Place };
export const LONGEST: Hit = { hole: 5, metres: 208, club: "Driver" };

export const TIMES = [
  { id: "sat", day: "Saturday", time: "08:20", places: 3 },
  { id: "sun", day: "Sunday", time: "10:40", places: 2 },
  { id: "wed", day: "Wednesday", time: "17:10", places: 4 },
];
