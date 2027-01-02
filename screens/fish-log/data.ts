export type KindId = "perch" | "pike" | "roach" | "tench" | "eel" | "trout";
/** Month and day as one number: 531 is 31 May. */
type DayOfYear = number;

export type Kind = {
  id: KindId;
  name: string;
  /** "a perch", "an eel". */
  one: string;
  /** Metres under the surface, from and to. */
  depth: [number, number];
  /** Usual length in cm, from and to. */
  size: [number, number];
  /** How far its measuring board goes, in cm. */
  board: number;
  /** SAMPLE closed seasons. Put in the rules of your own water. */
  closed: "never" | "always" | [DayOfYear, DayOfYear];
  /** Where it swims in the picture: middle (0 to 1 across), metres down, width on a 390 wide phone. */
  spot: { x: number; down: number; wide: number; faces: "left" | "right" };
};

export type Catch = { id: number; kind: KindId; cm: number; kept: boolean };
/** A day by the water. No catches is a day too. */
export type Day = { on: DayOfYear; catches: Catch[] };

export const LAKE = { name: "Alder Mere", metres: 10 };
export const TODAY = { on: 912, text: "Saturday 12 September" };

export const KINDS: Kind[] = [
  {
    id: "perch",
    name: "Perch",
    one: "a perch",
    depth: [3, 6],
    size: [20, 35],
    board: 50,
    closed: [401, 531],
    spot: { x: 0.73, down: 4.25, wide: 114, faces: "left" },
  },
  {
    id: "pike",
    name: "Pike",
    one: "a pike",
    depth: [1, 4],
    size: [50, 90],
    board: 120,
    closed: [215, 430],
    spot: { x: 0.31, down: 2.6, wide: 176, faces: "right" },
  },
  {
    id: "roach",
    name: "Roach",
    one: "a roach",
    depth: [0, 3],
    size: [15, 25],
    board: 40,
    closed: "never",
    spot: { x: 0.72, down: 1.15, wide: 84, faces: "left" },
  },
  {
    id: "tench",
    name: "Tench",
    one: "a tench",
    depth: [4, 7],
    size: [30, 50],
    board: 60,
    closed: [315, 615],
    spot: { x: 0.31, down: 5.7, wide: 134, faces: "right" },
  },
  {
    id: "eel",
    name: "Eel",
    one: "an eel",
    depth: [8, 10],
    size: [40, 80],
    board: 100,
    closed: "always",
    spot: { x: 0.74, down: 9.1, wide: 146, faces: "left" },
  },
  {
    id: "trout",
    name: "Trout",
    one: "a trout",
    depth: [6, 9],
    size: [25, 45],
    board: 70,
    closed: [1001, 331],
    spot: { x: 0.74, down: 7, wide: 126, faces: "left" },
  },
];

/** The newest day first. Every number in the app is counted from this list. */
export const DAYS: Day[] = [
  { on: 912, catches: [fish(1, "perch", 27), fish(2, "roach", 19)] },
  { on: 905, catches: [fish(3, "pike", 71)] },
  { on: 829, catches: [] },
  { on: 822, catches: [fish(4, "perch", 31, true), fish(5, "perch", 24), fish(6, "roach", 21)] },
  { on: 809, catches: [fish(7, "eel", 58)] },
  { on: 801, catches: [fish(8, "tench", 42), fish(9, "roach", 18)] },
  { on: 719, catches: [fish(10, "perch", 26, true), fish(11, "perch", 22)] },
  { on: 705, catches: [] },
  { on: 621, catches: [fish(12, "tench", 38), fish(13, "roach", 23)] },
  { on: 607, catches: [fish(14, "trout", 36, true), fish(15, "perch", 29, true)] },
  { on: 516, catches: [fish(16, "trout", 33), fish(17, "roach", 17)] },
  { on: 502, catches: [fish(18, "pike", 64)] },
  { on: 418, catches: [fish(19, "trout", 41, true)] },
  { on: 321, catches: [fish(20, "roach", 20)] },
];

/** No board measures less than this, in cm. */
export const SHORTEST = 5;

/** What the catch page holds when you open it: a perch, just measured. */
export const SAMPLE = { kind: "perch" as KindId, cm: 34 };

function fish(id: number, kind: KindId, cm: number, kept = false): Catch {
  return { id, kind, cm, kept };
}

export function kindOf(id: KindId) {
  return KINDS.find((one) => one.id === id) ?? (KINDS[0] as Kind);
}

/** The length the board starts at for a kind. */
export function startLength(id: KindId) {
  if (id === SAMPLE.kind) return SAMPLE.cm;
  const [from, to] = kindOf(id).size;
  return Math.round((from + to) / 2);
}

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");

export function dayText(on: DayOfYear) {
  return { day: `${on % 100}`, month: MONTHS[Math.floor(on / 100) - 1] ?? "" };
}

export function closedText({ closed }: Kind) {
  if (closed === "never") return "Open all year";
  if (closed === "always") return "All year";
  const [from, to] = closed.map(dayText);
  return `${from?.day} ${from?.month} to ${to?.day} ${to?.month}`;
}

export function isClosed({ closed }: Kind, on: DayOfYear) {
  if (typeof closed === "string") return closed === "always";
  const [from, to] = closed;
  // A season can run over New Year.
  return from <= to ? on >= from && on <= to : on >= from || on <= to;
}

/** Adds a catch to its day, or starts that day. */
export function addCatch(days: Day[], on: DayOfYear, made: Omit<Catch, "id">): Day[] {
  const one = { ...made, id: countUp(days).fish + 1 };
  if (!days.some((day) => day.on === on)) return [{ on, catches: [one] }, ...days];
  return days.map((day) => (day.on === on ? { ...day, catches: [...day.catches, one] } : day));
}

export function countUp(days: Day[]) {
  const all = days.flatMap((day) => day.catches);
  const kept = all.filter((one) => one.kept).length;
  const kinds = KINDS.map(({ id }) => {
    const lengths = all.filter((one) => one.kind === id).map((one) => one.cm);
    return { id, count: lengths.length, longest: Math.max(0, ...lengths) };
  }).sort((a, b) => b.count - a.count || b.longest - a.longest);
  return {
    days: days.length,
    fish: all.length,
    kept,
    back: all.length - kept,
    empty: days.filter((day) => day.catches.length === 0).length,
    kinds,
  };
}
