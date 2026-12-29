/** The whole shop in one place: prices, people, and the rules of the queue. No React in here. */

export const CUTS = {
  dry: { name: "Dry cut", note: "Scissors and clippers, any length", min: 25, price: 17 },
  fade: { name: "Skin fade", note: "Down to the skin, blended by hand", min: 35, price: 21 },
  one: { name: "One length", note: "Clippers all over, one guard", min: 15, price: 12 },
  both: {
    name: "Cut and beard",
    note: "A dry cut with the beard shaped to match",
    min: 40,
    price: 27,
  },
  beard: { name: "Beard trim", note: "Shaped, lined and oiled", min: 15, price: 11 },
  shave: { name: "Hot towel shave", note: "Open razor, two towels", min: 30, price: 22 },
  child: {
    name: "Under twelves",
    note: "With a booster seat for the small ones",
    min: 20,
    price: 13,
  },
} as const;

export type CutId = keyof typeof CUTS;
export const CUT_IDS = Object.keys(CUTS) as CutId[];

export const BARBERS = ["Marta", "Idris", "Col"] as const;

export type Hair = "crop" | "round" | "bun" | "long" | "beard" | "cap";
export type Tone = "deep" | "mid" | "pale";

export type Person = {
  id: string;
  name: string;
  cut: CutId;
  hair: Hair;
  tone: Tone;
  you?: boolean;
  /** Place in the row this person walked in to. Missing for those already there at the start. */
  from?: number;
};

export type Chair = {
  person: Person | null;
  /** Minutes until the chair is free. */
  left: number;
  /** The chair is yours and waits for you to sit down. */
  called: boolean;
};

export type State = {
  /** Minutes after midnight. */
  clock: number;
  chairs: Chair[];
  waiting: Person[];
  arrivals: number;
  lastArrival: number;
  /** Who sat down last, so the picture can walk them over. */
  seated: { n: number; list: { person: Person; chair: number }[] };
  /** Set once your cut is finished. */
  finished: Person | null;
};

export const TODAY = "Saturday";
export const CLOSES = 17 * 60;
/** The list closes early enough for everybody on it to be served. */
export const LAST_NAME = 16 * 60;
/** One minute in the shop, in milliseconds. Set it to 60_000 when real data comes in. */
export const MINUTE = 3000;
/** Longest row the picture has room for. */
export const PLACES = 6;

const walkIns: Omit<Person, "id">[] = [
  { name: "Asha", cut: "one", hair: "bun", tone: "pale" },
  { name: "Luca", cut: "dry", hair: "crop", tone: "deep" },
  { name: "Finn", cut: "child", hair: "cap", tone: "mid" },
  { name: "Musa", cut: "fade", hair: "round", tone: "pale" },
  { name: "Greg", cut: "beard", hair: "beard", tone: "deep" },
  { name: "Bea", cut: "dry", hair: "long", tone: "mid" },
  { name: "Tariq", cut: "both", hair: "beard", tone: "pale" },
  { name: "Noel", cut: "one", hair: "crop", tone: "mid" },
];

export const START: State = {
  clock: 11 * 60 + 20,
  chairs: [
    {
      person: { id: "owen", name: "Owen", cut: "dry", hair: "crop", tone: "pale" },
      left: 18,
      called: false,
    },
    {
      person: { id: "sam", name: "Sam", cut: "fade", hair: "round", tone: "pale" },
      left: 10,
      called: false,
    },
    {
      person: { id: "pete", name: "Pete", cut: "both", hair: "beard", tone: "pale" },
      left: 27,
      called: false,
    },
  ],
  waiting: [
    { id: "ollie", name: "Ollie", cut: "dry", hair: "long", tone: "mid" },
    { id: "kwame", name: "Kwame", cut: "fade", hair: "round", tone: "deep" },
    { id: "jun", name: "Jun", cut: "one", hair: "cap", tone: "pale" },
    { id: "teo", name: "Teo", cut: "beard", hair: "beard", tone: "mid" },
  ],
  arrivals: 0,
  lastArrival: 11 * 60 + 16,
  seated: { n: 0, list: [] },
  finished: null,
};

export type Turn = {
  place: number;
  chair: number;
  wait: number;
  parts: { name: string; min: number }[];
};

/**
 * Everybody takes the first chair that comes free, in order. A wait is therefore a plain sum:
 * the minutes left in that chair, plus the cuts that go before you in it.
 * The last entry is the turn of somebody who would join now.
 */
export function forecast({ chairs, waiting }: Pick<State, "chairs" | "waiting">): Turn[] {
  const lines = chairs.map((c) => ({
    total: c.person ? c.left : 0,
    parts: c.person ? [{ name: c.person.name, min: c.left }] : [],
  }));
  let place = 0;
  const take = (): Turn => {
    place++;
    let chair = 0;
    lines.forEach((l, i) => {
      if (l.total < lines[chair].total) chair = i;
    });
    return { place, chair, wait: lines[chair].total, parts: [...lines[chair].parts] };
  };
  const turns = waiting.map((p) => {
    const turn = take();
    const { min } = CUTS[p.cut];
    lines[turn.chair].total += min;
    lines[turn.chair].parts.push({ name: p.name, min });
    return turn;
  });
  return [...turns, take()];
}

function fill(state: State): State {
  const waiting = [...state.waiting];
  const list: State["seated"]["list"] = [];
  const chairs = state.chairs.map((c, chair) => {
    if (c.person) return c;
    const person = waiting.shift();
    if (!person) return c;
    list.push({ person, chair });
    return { person, left: CUTS[person.cut].min, called: !!person.you };
  });
  if (!list.length) return state;
  return { ...state, chairs, waiting, seated: { n: state.seated.n + 1, list } };
}

function tick(state: State): State {
  const clock = state.clock + 1;
  let finished = state.finished;
  const chairs = state.chairs.map((c) => {
    if (!c.person || c.called) return c;
    if (c.left > 1) return { ...c, left: c.left - 1 };
    if (c.person.you) finished = c.person;
    return { person: null, left: 0, called: false };
  });
  const next = fill({ ...state, clock, chairs, finished });
  if (next.waiting.length > 3 || clock - next.lastArrival < 4 || clock > LAST_NAME) return next;
  const guest = walkIns[next.arrivals % walkIns.length];
  const person = { ...guest, id: `walk-in-${next.arrivals}`, from: next.waiting.length };
  return {
    ...next,
    waiting: [...next.waiting, person],
    arrivals: next.arrivals + 1,
    lastArrival: clock,
  };
}

export type Action =
  | { type: "tick" | "skip" | "sit" | "leave" | "again" }
  | { type: "join"; name: string; cut: CutId };

export function reduce(state: State, action: Action): State {
  switch (action.type) {
    case "tick":
      return isCalled(state) ? state : tick(state);
    case "skip": {
      let next = state;
      for (let i = 0; i < 60 && next.seated.n === state.seated.n; i++) next = tick(next);
      return next;
    }
    case "join":
      if (hasYou(state) || state.waiting.length >= PLACES) return state;
      return {
        ...state,
        finished: null,
        waiting: [
          ...state.waiting,
          {
            id: `you-${state.clock}`,
            name: action.name,
            cut: action.cut,
            hair: "crop",
            tone: "deep",
            you: true,
            from: state.waiting.length,
          },
        ],
      };
    case "sit":
      return {
        ...state,
        chairs: state.chairs.map((c) => (c.called ? { ...c, called: false } : c)),
      };
    case "leave":
      return fill({
        ...state,
        waiting: state.waiting.filter((p) => !p.you),
        chairs: state.chairs.map((c) => (c.called ? { person: null, left: 0, called: false } : c)),
      });
    case "again":
      return START;
  }
}

export const isCalled = (s: State) => s.chairs.some((c) => c.called);
export const hasYou = (s: State) =>
  s.waiting.some((p) => p.you) || s.chairs.some((c) => c.person?.you);

export const time = (m: number) =>
  `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, "0")}`;

const WORDS = "now one two three four five six seven eight nine ten eleven twelve".split(" ");
export const inWords = (n: number) => WORDS[n] ?? String(n);

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth"];
export const ordinal = (n: number) => ORDINALS[n - 1] ?? `number ${n}`;
