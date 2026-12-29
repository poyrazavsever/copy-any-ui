export type Kind = "wash" | "dry";
export type Machine = { id: number; kind: Kind; kilos: 8 | 12 | 14 | 18 };
export type Programme = {
  degrees: number;
  name: string;
  minutes: number;
  /** Pence, by drum size in kilos. */
  price: Partial<Record<Machine["kilos"], number>>;
};
export type Run = { ends: number; mine: boolean; label?: string };
export type State = {
  /** Seconds since the page opened at 14:10 on a Tuesday. */
  now: number;
  runs: Record<number, Run>;
  hold: { id: number; until: number } | null;
  selected: number | null;
  degrees: Record<Kind, number>;
  watching: number[];
  note: string;
};
export type Action =
  | { type: "tick"; seconds: number }
  | { type: "tap"; id: number }
  | { type: "degrees"; kind: Kind; value: number }
  | { type: "start" }
  | { type: "release" }
  | { type: "watch"; id: number }
  | { type: "emptied"; id: number }
  | { type: "close" };

export const HOLD_SECONDS = 600;
/** How long somebody else's finished laundry sits before it is taken out. */
const EMPTYING = 20;
const OPENED = 14 * 3600 + 10 * 60;

export const MACHINES: Machine[] = [
  { id: 1, kind: "wash", kilos: 8 },
  { id: 2, kind: "wash", kilos: 8 },
  { id: 3, kind: "wash", kilos: 8 },
  { id: 4, kind: "wash", kilos: 12 },
  { id: 5, kind: "wash", kilos: 12 },
  { id: 6, kind: "wash", kilos: 18 },
  { id: 7, kind: "dry", kilos: 14 },
  { id: 8, kind: "dry", kilos: 14 },
  { id: 9, kind: "dry", kilos: 14 },
  { id: 10, kind: "dry", kilos: 14 },
];

export const PROGRAMMES: Record<Kind, Programme[]> = {
  wash: [
    { degrees: 20, name: "Cold", minutes: 28, price: { 8: 400, 12: 550, 18: 750 } },
    { degrees: 30, name: "Wool and silk", minutes: 32, price: { 8: 450, 12: 600, 18: 800 } },
    { degrees: 40, name: "Everyday", minutes: 36, price: { 8: 450, 12: 600, 18: 800 } },
    { degrees: 60, name: "Towels and sheets", minutes: 48, price: { 8: 550, 12: 700, 18: 950 } },
  ],
  dry: [
    { degrees: 50, name: "Gentle", minutes: 40, price: { 14: 400 } },
    { degrees: 65, name: "Everyday", minutes: 30, price: { 14: 350 } },
    { degrees: 75, name: "Towels", minutes: 20, price: { 14: 300 } },
  ],
};

export const START: State = {
  now: 0,
  runs: {
    1: { ends: 23 * 60 - 12, mine: false },
    3: { ends: 14, mine: false },
    5: { ends: 31 * 60 - 40, mine: false },
    6: { ends: 9 * 60 - 25, mine: false },
    7: { ends: 12 * 60 - 5, mine: false },
    9: { ends: 5 * 60 - 30, mine: false },
    10: { ends: 18 * 60 - 48, mine: false },
  },
  hold: null,
  selected: null,
  degrees: { wash: 40, dry: 65 },
  watching: [],
  note: "",
};

export const pounds = (pence: number) => `£${(pence / 100).toFixed(2)}`;

/** Clock time for a moment on the page. Ends are rounded up, so nobody comes back too early. */
export function clock(seconds: number, up = false) {
  const minutes = up ? Math.ceil((OPENED + seconds) / 60) : Math.floor((OPENED + seconds) / 60);
  const h = Math.floor(minutes / 60) % 24;
  return `${h}:${String(minutes % 60).padStart(2, "0")}`;
}

export const countdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export const machine = (id: number) => MACHINES.find((m) => m.id === id) ?? MACHINES[0];

export const programme = (state: State, kind: Kind) =>
  PROGRAMMES[kind].find((p) => p.degrees === state.degrees[kind]) ?? PROGRAMMES[kind][0];

export type Status = "free" | "held" | "busy" | "done";

export function status(state: State, id: number): Status {
  if (state.hold?.id === id) return "held";
  const run = state.runs[id];
  if (!run) return "free";
  return state.now < run.ends ? "busy" : "done";
}

function without(runs: Record<number, Run>, id: number) {
  const next = { ...runs };
  delete next[id];
  return next;
}

function tick(state: State, seconds: number): State {
  const now = state.now + seconds;
  let { runs, hold, selected, watching, note } = state;
  for (const { id } of MACHINES) {
    const run = runs[id];
    if (!run || now < run.ends) continue;
    if (state.now < run.ends && (run.mine || watching.includes(id))) {
      note = run.mine
        ? `Machine ${id} is done. Your laundry is waiting.`
        : `Machine ${id} has stopped. It is being emptied now.`;
      watching = watching.filter((w) => w !== id);
    }
    if (!run.mine && now >= run.ends + EMPTYING) {
      runs = without(runs, id);
      if (selected === id) selected = null;
    }
  }
  if (hold && now >= hold.until) {
    note = `Ten minutes are up, so machine ${hold.id} is free for everybody again.`;
    if (selected === hold.id) selected = null;
    hold = null;
  }
  return { ...state, now, runs, hold, selected, watching, note };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "tick":
      return tick(state, action.seconds);
    case "tap": {
      if (status(state, action.id) !== "free") return { ...state, selected: action.id };
      const until = state.now + HOLD_SECONDS;
      return {
        ...state,
        selected: action.id,
        hold: { id: action.id, until },
        note: `Held for ten minutes. Be here by ${clock(until)}.`,
      };
    }
    case "degrees":
      return { ...state, degrees: { ...state.degrees, [action.kind]: action.value } };
    case "start": {
      if (!state.hold) return state;
      const { id } = state.hold;
      const m = machine(id);
      const p = programme(state, m.kind);
      return {
        ...state,
        hold: null,
        selected: id,
        runs: {
          ...state.runs,
          [id]: {
            ends: state.now + p.minutes * 60,
            mine: true,
            label: `${p.name}, ${p.degrees}°, ${pounds(p.price[m.kilos] ?? 0)}`,
          },
        },
        note: `Machine ${id} is running. Go and have a coffee.`,
      };
    }
    case "release":
      return state.hold
        ? { ...state, hold: null, selected: null, note: `Machine ${state.hold.id} is free again.` }
        : state;
    case "watch": {
      const on = state.watching.includes(action.id);
      return {
        ...state,
        watching: on
          ? state.watching.filter((w) => w !== action.id)
          : [...state.watching, action.id],
        note: on ? "" : `We will say so right here when machine ${action.id} stops.`,
      };
    }
    case "emptied":
      return {
        ...state,
        runs: without(state.runs, action.id),
        selected: null,
        note: "Thank you. See you next week.",
      };
    case "close":
      return { ...state, selected: null };
  }
}
