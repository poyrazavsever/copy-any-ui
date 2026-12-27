/* The kitchen itself: menu, orders and the plan. No React in here, so it can be tested on its own.
 * Every moment is a whole number of seconds since midnight. */

export type StationId = "grill" | "pan" | "cold" | "sweet";
/** `places` is how many dishes a station can have on at the same time. */
export const stations: { id: StationId; name: string; places: number }[] = [
  { id: "grill", name: "Grill", places: 2 },
  { id: "pan", name: "Pan", places: 2 },
  { id: "cold", name: "Cold", places: 1 },
  { id: "sweet", name: "Sweet", places: 1 },
];

/** Every dish with its station and the minutes it needs. */
export const menu = {
  "Half chicken": { at: "grill", minutes: 14 },
  Ribeye: { at: "grill", minutes: 9 },
  "Lamb chops": { at: "grill", minutes: 8 },
  "Hispi cabbage": { at: "grill", minutes: 6 },
  "Sea bass": { at: "pan", minutes: 7 },
  Mussels: { at: "pan", minutes: 6 },
  Gnocchi: { at: "pan", minutes: 5 },
  Chips: { at: "pan", minutes: 4 },
  "Crab toast": { at: "cold", minutes: 4 },
  Beetroot: { at: "cold", minutes: 3 },
  Tomatoes: { at: "cold", minutes: 3 },
  "Apple tart": { at: "sweet", minutes: 8 },
  "Rice pudding": { at: "sweet", minutes: 4 },
  Sorbet: { at: "sweet", minutes: 3 },
} satisfies Record<string, { at: StationId; minutes: number }>;
export type Dish = keyof typeof menu;
export const dishes = Object.keys(menu) as Dish[];

export type Line = { dish: Dish; count: number };
export type Bar = { line: number; station: StationId; place: number; start: number; end: number };
export type Ticket = {
  id: number;
  table: number;
  course: "Starters" | "Mains" | "Sweets";
  lines: Line[];
  allergy?: string;
  ordered: number;
  held: boolean;
  /** When all its dishes are ready together, and what each station does for that. */
  ready: number | null;
  bars: Bar[];
  /** Once the first dish is on, the plan of this ticket no longer moves. */
  begun: boolean;
  /** Lines that cannot be cooked because the dish ran out. */
  out: number[];
};

type Order = Omit<Ticket, "id" | "ordered" | "ready" | "bars" | "begun" | "out"> & { in: number };
const at = (h: number, m: number, sec = 0) => h * 3600 + m * 60 + sec;

/* Friday night. `in` is the second at which the order comes in; after the last one the list starts again. */
const START = at(19, 24);
export const OPEN = at(19, 42);
const evening: Order[] = [
  {
    in: 0,
    table: 12,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Lamb chops", count: 2 },
      { dish: "Chips", count: 2 },
    ],
  },
  {
    in: 190,
    table: 7,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Half chicken", count: 1 },
      { dish: "Crab toast", count: 2 },
    ],
  },
  {
    in: 330,
    table: 3,
    course: "Mains",
    held: false,
    allergy: "Nuts",
    lines: [
      { dish: "Ribeye", count: 2 },
      { dish: "Sea bass", count: 1 },
      { dish: "Tomatoes", count: 1 },
    ],
  },
  {
    in: 500,
    table: 16,
    course: "Mains",
    held: true,
    lines: [
      { dish: "Mussels", count: 2 },
      { dish: "Chips", count: 1 },
    ],
  },
  {
    in: 620,
    table: 21,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Lamb chops", count: 1 },
      { dish: "Gnocchi", count: 1 },
    ],
  },
  {
    in: 800,
    table: 5,
    course: "Mains",
    held: false,
    allergy: "Shellfish",
    lines: [
      { dish: "Ribeye", count: 1 },
      { dish: "Hispi cabbage", count: 1 },
      { dish: "Beetroot", count: 1 },
    ],
  },
  {
    in: 860,
    table: 9,
    course: "Sweets",
    held: false,
    lines: [
      { dish: "Apple tart", count: 1 },
      { dish: "Rice pudding", count: 2 },
    ],
  },
  {
    in: 940,
    table: 14,
    course: "Mains",
    held: false,
    allergy: "Milk",
    lines: [
      { dish: "Lamb chops", count: 2 },
      { dish: "Sea bass", count: 1 },
    ],
  },
  {
    in: 1030,
    table: 2,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Half chicken", count: 2 },
      { dish: "Mussels", count: 1 },
      { dish: "Tomatoes", count: 1 },
    ],
  },
  {
    in: 1560,
    table: 18,
    course: "Starters",
    held: false,
    lines: [
      { dish: "Crab toast", count: 2 },
      { dish: "Mussels", count: 1 },
    ],
  },
  {
    in: 1800,
    table: 11,
    course: "Mains",
    held: false,
    allergy: "Eggs",
    lines: [
      { dish: "Ribeye", count: 1 },
      { dish: "Gnocchi", count: 2 },
    ],
  },
  {
    in: 2080,
    table: 4,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Hispi cabbage", count: 1 },
      { dish: "Sea bass", count: 1 },
      { dish: "Beetroot", count: 1 },
    ],
  },
  { in: 2360, table: 20, course: "Sweets", held: false, lines: [{ dish: "Sorbet", count: 2 }] },
  {
    in: 2600,
    table: 8,
    course: "Mains",
    held: false,
    lines: [
      { dish: "Lamb chops", count: 2 },
      { dish: "Mussels", count: 1 },
    ],
  },
];
const ROUND = 2900;
/** The rail takes no more than this; later orders wait at the door. */
export const FULL = 11;

type Step =
  | { kind: "move"; id: number; from: number; to: number }
  | { kind: "bump"; ticket: Ticket; from: number }
  | { kind: "hold" | "fire"; id: number }
  | { kind: "out"; dish: Dish; was: boolean };
export type Kitchen = {
  now: number;
  /** In the order of the rail. That order is also the order in which places are given out. */
  rail: Ticket[];
  soldOut: Dish[];
  done: number;
  next: number;
  past: Step[];
};

/** Gives one ticket the earliest moment at which all its dishes can be ready together. Only when a
 * station has fewer places than the ticket has dishes for it, one of them goes on before the other. */
export function planOne(ticket: Ticket, taken: Bar[], now: number): Pick<Ticket, "ready" | "bars"> {
  const work = ticket.lines
    .map((line, i) => ({
      i,
      long: menu[line.dish].minutes * 60,
      at: menu[line.dish].at as StationId,
    }))
    .filter((w) => !ticket.out.includes(w.i))
    .sort((a, b) => b.long - a.long);
  if (work.length === 0) return { ready: null, bars: [] };
  /* The moment can only be: from now, or from the end of another bar, plus work that must fit in. */
  const spans = stations.flatMap((st) => {
    const long = work.filter((w) => w.at === st.id).map((w) => w.long);
    return [...long, long.reduce((sum, n) => sum + n, 0)].map((n) => ({ at: st.id, long: n }));
  });
  const moments = spans
    .flatMap((sp) =>
      [now, ...taken.filter((b) => b.station === sp.at).map((b) => b.end)].map((m) => m + sp.long),
    )
    .filter((m) => m >= now + work[0].long)
    .sort((a, b) => a - b);
  for (const ready of moments) {
    const bars: Bar[] = [];
    for (const w of work) {
      const places = stations.find((st) => st.id === w.at)?.places ?? 0;
      const mine = bars.filter((b) => b.station === w.at);
      const ends = mine.length < places ? [ready] : mine.map((b) => b.start).sort((a, b) => b - a);
      const found = ends
        .flatMap((end) => Array.from({ length: places }, (_, place) => ({ place, end })))
        .find(
          ({ place, end }) =>
            end - w.long >= now &&
            [...taken, ...mine].every(
              (b) =>
                b.station !== w.at || b.place !== place || b.end <= end - w.long || b.start >= end,
            ),
        );
      if (!found) break;
      bars.push({
        line: w.i,
        station: w.at,
        place: found.place,
        start: found.end - w.long,
        end: found.end,
      });
    }
    if (bars.length === work.length) return { ready, bars };
  }
  return { ready: null, bars: [] };
}

/** The whole plan again: tickets that have begun stay, the others are fitted in along the rail. */
export function plan(k: Kitchen): Kitchen {
  const taken = k.rail.filter((t) => t.begun).flatMap((t) => t.bars);
  const rail = k.rail.map((t) => {
    if (t.begun) return t;
    const out = t.lines.flatMap((l, i) => (k.soldOut.includes(l.dish) ? [i] : []));
    const fresh = { ...t, out };
    if (t.held) return { ...fresh, ready: null, bars: [] };
    const found = planOne(fresh, taken, k.now);
    taken.push(...found.bars);
    return { ...fresh, ...found };
  });
  return { ...k, rail };
}

/** Lets the clock run. Nothing is skipped, however large the step. */
export function run(k: Kitchen, seconds: number): Kitchen {
  let state = k;
  for (let s = 0; s < seconds; s++) {
    const now = state.now + 1;
    let rail = state.rail;
    if (rail.some((t) => !t.begun && t.bars.some((b) => b.start <= now)))
      rail = rail.map((t) =>
        !t.begun && t.bars.some((b) => b.start <= now) ? { ...t, begun: true } : t,
      );
    state = { ...state, now, rail };
    const order = evening[state.next % evening.length];
    const when = START + Math.floor(state.next / evening.length) * ROUND + order.in;
    if (now >= when && rail.length < FULL) {
      const { in: _, ...rest } = order;
      const ticket: Ticket = {
        ...rest,
        id: state.next + 1,
        ordered: now,
        ready: null,
        bars: [],
        begun: false,
        out: [],
      };
      state = plan({ ...state, rail: [...rail, ticket], next: state.next + 1 });
    }
  }
  return state;
}

export type Action =
  | { do: "run"; seconds: number }
  | { do: "slide"; id: number; to: number }
  | { do: "dropped"; id: number; from: number }
  | { do: "hold" | "fire" | "bump"; id: number }
  | { do: "out"; dish: Dish }
  | { do: "undo" };

const shift = (rail: Ticket[], id: number, to: number) => {
  const from = rail.findIndex((t) => t.id === id);
  if (from < 0) return rail;
  const next = [...rail];
  const [ticket] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(next.length, to)), 0, ticket);
  return next;
};
const flip = (list: Dish[], dish: Dish) =>
  list.includes(dish) ? list.filter((d) => d !== dish) : [...list, dish];
const remember = (k: Kitchen, step: Step): Kitchen => ({
  ...k,
  past: [...k.past.slice(-19), step],
});
const holdIt = (k: Kitchen, id: number, held: boolean) =>
  plan({ ...k, rail: k.rail.map((t) => (t.id === id && !t.begun ? { ...t, held } : t)) });

export function kitchen(k: Kitchen, a: Action): Kitchen {
  switch (a.do) {
    case "run":
      return run(k, a.seconds);
    case "slide":
      return k.rail[a.to]?.id === a.id ? k : plan({ ...k, rail: shift(k.rail, a.id, a.to) });
    case "dropped": {
      const to = k.rail.findIndex((t) => t.id === a.id);
      return to === a.from || to < 0
        ? k
        : remember(k, { kind: "move", id: a.id, from: a.from, to });
    }
    case "hold":
    case "fire":
      return remember(holdIt(k, a.id, a.do === "hold"), { kind: a.do, id: a.id });
    case "bump": {
      const from = k.rail.findIndex((t) => t.id === a.id);
      const ticket = k.rail[from];
      if (!ticket || !isDone(ticket, k.now)) return k;
      const rest = plan({ ...k, rail: k.rail.filter((t) => t.id !== a.id), done: k.done + 1 });
      return remember(rest, { kind: "bump", ticket, from });
    }
    case "out": {
      const was = k.soldOut.includes(a.dish);
      return remember(plan({ ...k, soldOut: flip(k.soldOut, a.dish) }), {
        kind: "out",
        dish: a.dish,
        was,
      });
    }
    case "undo": {
      const step = k.past[k.past.length - 1];
      if (!step) return k;
      const back = { ...k, past: k.past.slice(0, -1) };
      if (step.kind === "move")
        return plan({ ...back, rail: shift(back.rail, step.id, step.from) });
      if (step.kind === "out")
        return back.soldOut.includes(step.dish) === step.was
          ? back
          : plan({ ...back, soldOut: flip(back.soldOut, step.dish) });
      if (step.kind === "bump") {
        const rail = [...back.rail];
        rail.splice(step.from, 0, step.ticket);
        return plan({ ...back, rail, done: back.done - 1 });
      }
      return holdIt(back, step.id, step.kind === "fire");
    }
  }
}

/** Ready to go out, or with nothing left that could be cooked. */
export const isDone = (t: Ticket, now: number) =>
  t.begun ? t.ready !== null && t.ready <= now : !t.held && t.out.length === t.lines.length;

export const undoText = (k: Kitchen) => {
  const step = k.past[k.past.length - 1];
  if (!step) return "";
  if (step.kind === "out") return `${step.dish} ${step.was ? "back on" : "sold out"}`;
  const table =
    step.kind === "bump" ? step.ticket.table : k.rail.find((t) => t.id === step.id)?.table;
  const verb = { move: "moved", bump: "bumped", hold: "held", fire: "fired" }[step.kind];
  return `Table ${table ?? ""} ${verb}`;
};

/** The dish that has to go on next, over all stations. */
export function nextUp(k: Kitchen) {
  let best: { ticket: Ticket; dish: Dish; start: number } | null = null;
  for (const ticket of k.rail)
    for (const bar of ticket.bars)
      if (bar.start > k.now && (!best || bar.start < best.start))
        best = { ticket, dish: ticket.lines[bar.line].dish, start: bar.start };
  return best;
}

export const hhmm = (t: number) =>
  `${String(Math.floor(t / 3600) % 24).padStart(2, "0")}:${String(Math.floor(t / 60) % 60).padStart(2, "0")}`;
export const mss = (sec: number) =>
  `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.floor(Math.max(0, sec)) % 60).padStart(2, "0")}`;

/** The screen as it opens: the evening has been running since 19:24, and what was ready has gone. */
export function openKitchen(): Kitchen {
  let k: Kitchen = {
    now: START - 1,
    rail: [],
    soldOut: ["Rice pudding"],
    done: 23,
    next: 0,
    past: [],
  };
  while (k.now < OPEN) {
    k = run(k, 1);
    const old = k.rail.find((t) => t.ready !== null && t.ready + 50 < k.now && t.begun);
    if (old) k = plan({ ...k, rail: k.rail.filter((t) => t !== old), done: k.done + 1 });
  }
  return k;
}
