export type Tone = "moss" | "ochre" | "lake" | "plum";
export type Entry = {
  id: string;
  title: string;
  place?: string;
  from: number;
  to: number;
  tone: Tone;
  /** Set when the entry came from the list on the left, so it can go back there. */
  task?: string;
};
export type Task = { id: string; title: string; length: number };
export type Book = { days: Record<number, Entry[]>; tasks: Task[] };
export type Gap = { from: number; to: number };

/** The working day in minutes, the snapping step and the shortest entry. */
export const open = 540;
export const close = 1080;
export const step = 15;
export const shortest = 30;
export const today = 26;
export const now = 640;
export const lastDay = 31;

/** January 2027 starts on a Friday. */
const names = ["Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
export const weekday = (day: number) => names[(day - 1) % 7];
export const weeks = [0, 1, 2, 3, 4].map((week) =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => week * 7 + d - 3),
);

const e = (id: string, from: number, to: number, title: string, tone: Tone, place?: string) => ({
  id,
  from,
  to,
  title,
  tone,
  place,
});

export const start: Book = {
  days: {
    5: [e("a1", 600, 720, "First read-through", "moss", "Rehearsal room")],
    8: [e("a2", 840, 900, "Budget with Petra", "ochre", "Her office")],
    12: [
      e("a3", 570, 660, "Measure the stage", "moss", "Main stage"),
      e("a4", 780, 840, "Fabric samples", "plum", "Studio"),
    ],
    14: [e("a5", 660, 750, "Staircase, first sketch", "lake", "Studio")],
    19: [
      e("a6", 540, 720, "Build the model", "lake", "Studio"),
      e("a7", 900, 960, "Show Tomas the model", "moss", "Studio"),
    ],
    21: [e("a8", 600, 690, "Timber yard", "ochre", "Dock 9")],
    25: [
      e("a9", 570, 660, "Week plan with Ilse", "moss", "Studio"),
      e("b1", 840, 990, "Paint shop, first coat", "ochre", "Hall B"),
    ],
    26: [
      e("c1", 540, 615, "Model box with Ilse", "moss", "Studio"),
      e("c2", 720, 780, "Lunch by the canal", "plum"),
      e("c3", 780, 870, "Paint shop, second coat", "ochre", "Hall B"),
      e("c4", 990, 1080, "Light test with Tomas", "lake", "Main stage"),
    ],
    27: [
      e("d1", 570, 660, "Costume fitting, act two", "plum", "Wardrobe"),
      e("d2", 840, 870, "Call with the printer", "ochre"),
    ],
    28: [
      e("f1", 600, 780, "Load in", "ochre", "Main stage"),
      e("f2", 900, 1080, "Rehearsal with light", "lake", "Main stage"),
    ],
    29: [e("g1", 660, 720, "Notes with Tomas", "moss", "Canteen")],
    30: [e("h1", 840, 1080, "Opening night, last checks", "lake", "Main stage")],
  },
  tasks: [
    { id: "t1", title: "Order the gauze", length: 30 },
    { id: "t2", title: "Draw the staircase", length: 90 },
    { id: "t3", title: "Ring the theatre in Ghent", length: 45 },
  ],
};

export const clock = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const span = (m: number) => {
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return [h ? `${h}h` : "", rest || !h ? `${rest}m` : ""].filter(Boolean).join(" ");
};

export const sorted = (list: Entry[]) => [...list].sort((a, b) => a.from - b.from);

export function gaps(list: Entry[]): Gap[] {
  const out: Gap[] = [];
  let at = open;
  for (const entry of sorted(list)) {
    if (entry.from > at) out.push({ from: at, to: entry.from });
    at = Math.max(at, entry.to);
  }
  if (at < close) out.push({ from: at, to: close });
  return out;
}

export const longest = (list: Gap[]) =>
  list.reduce<Gap | undefined>((a, b) => (a && a.to - a.from >= b.to - b.from ? a : b), undefined);

/** The free start closest to the wished one, or undefined when nothing fits. */
export function fit(others: Entry[], length: number, wish: number) {
  let best: number | undefined;
  for (const gap of gaps(others)) {
    if (gap.to - gap.from < length) continue;
    const at = Math.min(Math.max(wish, gap.from), gap.to - length);
    if (best === undefined || Math.abs(at - wish) < Math.abs(best - wish)) best = at;
  }
  return best;
}
