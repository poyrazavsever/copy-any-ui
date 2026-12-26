export type FilmId = "fox" | "whale" | "skerry" | "train";

export type Film = {
  id: FilmId;
  title: string;
  /** How the title breaks on the big screen. */
  lines: string[];
  short: string;
  line: string;
  minutes: number;
  ages: string;
  /** The colour its slide gives to the lamp. */
  light: string;
};

export const films: Film[] = [
  {
    id: "fox",
    title: "A Fox on Every Roof",
    lines: ["A Fox", "on Every", "Roof"],
    short: "Fox",
    line: "Twelve chimneys, one fox and a town that has stopped locking its windows.",
    minutes: 84,
    ages: "all ages",
    light: "#ffc25c",
  },
  {
    id: "whale",
    title: "A Whale Over Aldmoor",
    lines: ["A Whale", "Over", "Aldmoor"],
    short: "Whale",
    line: "A village wakes up to find a whale where the weather used to be.",
    minutes: 102,
    ages: "all ages",
    light: "#bba6ff",
  },
  {
    id: "skerry",
    title: "Nine Nights at Skerry",
    lines: ["Nine", "Nights", "at Skerry"],
    short: "Skerry",
    line: "The relief boat is late, the lamp has to stay lit, and somebody miscounted the nights.",
    minutes: 118,
    ages: "12 and over",
    light: "#8fe3c6",
  },
  {
    id: "train",
    title: "Slow Train to Perrin",
    lines: ["Slow", "Train to", "Perrin"],
    short: "Train",
    line: "It left at twenty to five and has not arrived since. Nobody aboard seems to mind.",
    minutes: 91,
    ages: "all ages",
    light: "#ff9a80",
  },
];

export const filmById = (id: FilmId) => films.find((f) => f.id === id) as Film;

export const days = [
  { short: "Fri", name: "Friday", date: "5 March" },
  { short: "Sat", name: "Saturday", date: "6 March" },
  { short: "Sun", name: "Sunday", date: "7 March" },
  { short: "Mon", name: "Monday", date: "8 March" },
  { short: "Tue", name: "Tuesday", date: "9 March" },
  { short: "Wed", name: "Wednesday", date: "10 March" },
  { short: "Thu", name: "Thursday", date: "11 March" },
];

export type Showing = { id: string; film: FilmId; day: number; start: number };

const at = (day: number, clock: string, film: FilmId): Showing => {
  const [h, m] = clock.split(":").map(Number);
  return { id: `${days[day].short}-${clock}`, film, day, start: h * 60 + m };
};

/** One screen, so every film ends before the next one starts. */
export const showings: Showing[] = [
  at(0, "16:00", "train"),
  at(0, "17:50", "whale"),
  at(0, "20:00", "fox"),
  at(0, "21:50", "skerry"),
  at(1, "11:00", "fox"),
  at(1, "13:00", "train"),
  at(1, "15:00", "whale"),
  at(1, "17:15", "skerry"),
  at(1, "19:45", "whale"),
  at(1, "21:55", "train"),
  at(2, "11:00", "fox"),
  at(2, "13:00", "whale"),
  at(2, "15:15", "skerry"),
  at(2, "17:45", "train"),
  at(2, "19:45", "fox"),
  at(4, "17:30", "skerry"),
  at(4, "20:00", "fox"),
  at(5, "14:00", "whale"),
  at(5, "18:00", "train"),
  at(5, "20:00", "whale"),
  at(6, "17:15", "train"),
  at(6, "19:15", "skerry"),
  at(6, "21:40", "fox"),
];

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const endOf = (s: Showing) => s.start + filmById(s.film).minutes;

export const ROWS = ["A", "B", "C", "D", "E", "F"];
export const PER_ROW = 8;

/** Which seats are gone, the same every time for the same showing. */
export function takenSeats(id: string) {
  let seed = 7;
  for (const c of id) seed = (seed * 31 + c.charCodeAt(0)) % 9973;
  const taken = new Set<string>();
  for (let k = 0; k < 7; k++) {
    seed = (seed * 137 + 71) % 9973;
    const row = ROWS[seed % ROWS.length];
    const n = 1 + (Math.floor(seed / 7) % (PER_ROW - 1));
    taken.add(`${row}${n}`);
    taken.add(`${row}${n + 1}`);
  }
  return taken;
}

export const fares = [
  { id: "full", name: "Full price", price: 11 },
  { id: "young", name: "Under 26", price: 8 },
  { id: "member", name: "Member", price: 7 },
] as const;
export type FareId = (typeof fares)[number]["id"];
export const fareOf = (id: FareId) => fares.find((f) => f.id === id) as (typeof fares)[number];

export const MAX_SEATS = 6;
export const MEMBERSHIP = 48;

export const barItems = [
  { id: "cider", name: "Merrin cider", price: 4.5 },
  { id: "wine", name: "Red, by the glass", price: 6 },
  { id: "fizz", name: "Ginger fizz", price: 3.5 },
  { id: "tea", name: "Pot of tea", price: 3 },
  { id: "corn", name: "Salt popcorn", price: 3.5 },
  { id: "almonds", name: "Warm almonds", price: 4 },
] as const;
export type BarId = (typeof barItems)[number]["id"];

export const pounds = (n: number) => `£${n.toFixed(2)}`;
