/** Every plan is six working weeks. Positions and lengths are in working days. */
export const DAYS = 30;

export const kinds = [
  { id: "design", name: "Design", note: "Draws and decides", team: ["Ida", "Oskar"] },
  { id: "build", name: "Build", note: "Makes and mounts", team: ["Ravi", "Mette", "Jun"] },
  { id: "words", name: "Words", note: "Writes and records", team: ["Noor", "Pascal"] },
] as const;

export type Kind = (typeof kinds)[number]["id"];
export type Task = { id: string; name: string; kind: Kind; who: string[]; at: number; len: number };
/** `was` is where the task stood in the first plan: [start, length]. */
type Planned = Task & { was: [number, number] };
export type Project = {
  id: string;
  name: string;
  lines: [string, string];
  /** Monday of the first week, as [year, month, day]. */
  from: [number, number, number];
  today: number;
  tasks: Planned[];
};

const task = (
  name: string,
  kind: Kind,
  who: string[],
  at: number,
  len: number,
  was: [number, number] = [at, len],
): Planned => ({ id: name.toLowerCase().replaceAll(" ", "-"), name, kind, who, at, len, was });

export const projects: Project[] = [
  {
    id: "mill",
    name: "Tide Mill",
    lines: ["Tide Mill", "Museum"],
    from: [2026, 3, 2],
    today: 17,
    tasks: [
      task("Route study", "design", ["Ida"], 0, 8, [0, 6]),
      task("Symbol set", "design", ["Oskar", "Ida"], 6, 9, [4, 9]),
      task("Audio stops", "words", ["Noor"], 9, 11, [6, 12]),
      task("Wall panels", "build", ["Ravi", "Mette"], 12, 10, [11, 8]),
      task("Floor map", "build", ["Jun"], 17, 8, [17, 8]),
      task("Opening night", "words", ["Pascal", "Noor"], 23, 6, [22, 6]),
    ],
  },
  {
    id: "ferry",
    name: "Night Ferry",
    lines: ["Night Ferry", "Timetable"],
    from: [2026, 3, 9],
    today: 24,
    tasks: [
      task("Rider talks", "words", ["Pascal"], 0, 6),
      task("Type at sea", "design", ["Ida"], 3, 10, [3, 8]),
      task("Deck signs", "build", ["Mette"], 8, 9, [8, 12]),
      task("Pocket card", "design", ["Oskar"], 14, 6, [12, 8]),
      task("Pier screens", "build", ["Jun", "Ravi"], 15, 12, [16, 9]),
      task("Crew guide", "words", ["Noor"], 20, 7, [19, 7]),
    ],
  },
  {
    id: "bakery",
    name: "Loaf Bakery",
    lines: ["Loaf Bakery", "Packaging"],
    from: [2026, 3, 16],
    today: 9,
    tasks: [
      task("Bag samples", "build", ["Ravi"], 0, 7, [0, 5]),
      task("Label grid", "design", ["Oskar"], 2, 8),
      task("Flour names", "words", ["Noor", "Pascal"], 5, 9, [4, 7]),
      task("Box shapes", "design", ["Ida"], 9, 8, [10, 8]),
      task("Print run", "build", ["Mette", "Jun"], 16, 9, [15, 8]),
      task("Shop cards", "words", ["Pascal"], 22, 5, [20, 5]),
    ],
  },
  {
    id: "garden",
    name: "Paper Garden",
    lines: ["Paper Garden", "Pop-up book"],
    from: [2026, 3, 23],
    today: 4,
    tasks: [
      task("Fold tests", "build", ["Mette"], 0, 9, [0, 7]),
      task("Plant drawings", "design", ["Ida", "Oskar"], 1, 12),
      task("Short texts", "words", ["Noor"], 6, 8, [5, 8]),
      task("Colour proofs", "design", ["Oskar"], 13, 6, [12, 6]),
      task("Die cutting", "build", ["Ravi", "Jun"], 17, 9, [16, 9]),
      task("Reading aloud", "words", ["Pascal"], 25, 4, [24, 4]),
    ],
  },
];

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const MONTH =
  "January February March April May June July August September October November December";

/** The date of a working day, counted from the project's first Monday. */
export function dateOf(p: Project, day: number) {
  const whole = Math.floor(day);
  const [y, m, d] = p.from;
  const at = new Date(Date.UTC(y, m - 1, d + Math.floor(whole / 5) * 7 + (whole % 5)));
  const month = MONTH.split(" ")[at.getUTCMonth()];
  const num = at.getUTCDate();
  return {
    long: `${WEEK[whole % 5]} ${num} ${month}`,
    short: `${num} ${month.slice(0, 3)}`,
  };
}

export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const worked = (t: Task, today: number) => clamp(today - t.at, 0, t.len);

/** Share of the work that lies before today, for one kind or for everything. */
export function share(tasks: Task[], today: number, kind?: Kind) {
  const mine = kind ? tasks.filter((t) => t.kind === kind) : tasks;
  const all = mine.reduce((n, t) => n + t.len, 0);
  return mine.reduce((n, t) => n + worked(t, today), 0) / all;
}

export const left = (tasks: Task[], today: number, kind: Kind) =>
  Math.round(
    tasks.filter((t) => t.kind === kind).reduce((n, t) => n + t.len - worked(t, today), 0),
  );

export const endOf = (spans: [number, number][]) => Math.max(...spans.map(([a, n]) => a + n));

/** How many jobs run at the same time, with soft shoulders, sampled over the six weeks. */
export const SAMPLES = 61;
export function load(spans: [number, number][]) {
  const step = (x: number) => 1 / (1 + Math.exp(-x / 0.85));
  return Array.from({ length: SAMPLES }, (_, i) => {
    const x = (i / (SAMPLES - 1)) * DAYS;
    return spans.reduce((n, [a, len]) => n + step(x - a) * step(a + len - x), 0);
  });
}
