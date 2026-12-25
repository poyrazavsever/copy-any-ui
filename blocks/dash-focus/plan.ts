/** The sheet runs from 8:00 to 18:00. Times are minutes after eight, lengths are minutes. */
export const DAY = 600;
export const SNAP = 15;
export const SHORTEST = 30;
/** The planner is a still picture of one moment: Wednesday, half past ten. */
export const NOW = { day: 2, at: 150 };

export const days = [
  { short: "Mon", long: "Monday", date: 4 },
  { short: "Tue", long: "Tuesday", date: 5 },
  { short: "Wed", long: "Wednesday", date: 6 },
  { short: "Thu", long: "Thursday", date: 7 },
  { short: "Fri", long: "Friday", date: 8 },
];

export type Kind = "thesis" | "radio" | "fixed";
export const names: Record<Kind, string> = {
  thesis: "Thesis",
  radio: "Radio play",
  fixed: "Appointment",
};
export type Block = {
  id: string;
  name: string;
  kind: Kind;
  day: number;
  at: number;
  len: number;
  /** Minutes really spent on it. */
  worked: number;
  done?: boolean;
};
export type Waiting = { id: string; name: string; kind: Kind; len: number };

const done = (len: number) => ({ len, worked: len, done: true });
const open = (len: number) => ({ len, worked: 0 });

export const week: Block[] = [
  { id: "notes", name: "Read the field notes", kind: "thesis", day: 0, at: 30, ...done(120) },
  { id: "seminar", name: "Seminar", kind: "fixed", day: 0, at: 180, ...open(90) },
  { id: "ferry", name: "Record the ferry", kind: "radio", day: 0, at: 330, ...done(120) },
  { id: "chapter-1", name: "Chapter three, start", kind: "thesis", day: 1, at: 60, ...done(180) },
  { id: "scene-1", name: "Cut scene one", kind: "radio", day: 1, at: 300, ...done(90) },
  { id: "dentist", name: "Dentist", kind: "fixed", day: 1, at: 420, ...open(60) },
  { id: "footnotes", name: "Sort the footnotes", kind: "thesis", day: 2, at: 30, ...done(90) },
  { id: "chapter-2", name: "Chapter three, middle", kind: "thesis", day: 2, at: 150, ...open(120) },
  { id: "scene-2", name: "Cut scene two", kind: "radio", day: 2, at: 330, ...open(120) },
  { id: "ines", name: "Call with Ines", kind: "fixed", day: 2, at: 480, ...open(45) },
  { id: "maps", name: "Draw the river maps", kind: "thesis", day: 3, at: 30, ...open(150) },
  { id: "library", name: "Library shift", kind: "fixed", day: 3, at: 240, ...open(150) },
  { id: "voices", name: "Voices, second take", kind: "radio", day: 3, at: 450, ...open(90) },
  { id: "chapter-3", name: "Chapter three, end", kind: "thesis", day: 4, at: 60, ...open(150) },
  { id: "mix", name: "Mix both scenes", kind: "radio", day: 4, at: 270, ...open(120) },
];

export const waiting: Waiting[] = [
  { id: "reviewer", name: "Answer the reviewer", kind: "thesis", len: 60 },
  { id: "door", name: "Find a door sound", kind: "radio", len: 45 },
  { id: "sources", name: "Check the sources", kind: "thesis", len: 90 },
];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const snap = (v: number) => Math.round(v / SNAP) * SNAP;

export const clock = (at: number) =>
  `${8 + Math.floor(at / 60)}:${String(Math.round(at % 60)).padStart(2, "0")}`;
export const span = (b: { at: number; len: number }) => `${clock(b.at)} to ${clock(b.at + b.len)}`;
export const long = (minutes: number) => {
  const m = Math.round(minutes);
  const [h, rest] = [Math.floor(m / 60), m % 60];
  if (!h) return `${rest} min`;
  return rest ? `${h} h ${rest}` : `${h} h`;
};

/** Minutes worked and minutes planned, for one kind or for both. */
export function sums(blocks: Block[], kind?: Kind) {
  const mine = blocks.filter((b) => (kind ? b.kind === kind : b.kind !== "fixed"));
  return {
    worked: mine.reduce((n, b) => n + b.worked, 0),
    planned: mine.reduce((n, b) => n + (b.done ? b.worked : b.len), 0),
  };
}

/** What is done or fixed by others stays where it is. */
export const loose = (b: Block) => !b.done && b.kind !== "fixed";

/**
 * Puts one block somewhere and lets its neighbours step aside. Returns null when they cannot:
 * the day is full, or somebody who may not move is in the way.
 */
export function place(blocks: Block[], next: Block): Block[] | null {
  if (next.at < 0 || next.at + next.len > DAY) return null;
  const mates = blocks.filter((b) => b.id !== next.id && b.day === next.day);
  const middle = next.at + next.len / 2;
  const moved = new Map([[next.id, next]]);
  const shift = (b: Block, at: number) => {
    if (!loose(b) || at < 0 || at + b.len > DAY) return false;
    moved.set(b.id, { ...b, at });
    return true;
  };
  let floor = next.at + next.len;
  for (const b of mates.filter((m) => m.at + m.len / 2 >= middle).sort((a, z) => a.at - z.at)) {
    if (b.at < floor && !shift(b, floor)) return null;
    floor = Math.max(b.at, floor) + b.len;
  }
  let roof = next.at;
  for (const b of mates.filter((m) => m.at + m.len / 2 < middle).sort((a, z) => z.at - a.at)) {
    if (b.at + b.len > roof && !shift(b, roof - b.len)) return null;
    roof = Math.min(b.at, roof - b.len);
  }
  return blocks.map((b) => moved.get(b.id) ?? b);
}

/** The first gap from now on that is long enough. */
export function gap(blocks: Block[], len: number) {
  for (let day = NOW.day; day < days.length; day++)
    for (let at = day === NOW.day ? NOW.at : 0; at + len <= DAY; at += SNAP)
      if (!blocks.some((b) => b.day === day && b.at < at + len && b.at + b.len > at))
        return { day, at };
  return null;
}
