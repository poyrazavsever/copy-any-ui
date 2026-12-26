/* The rules of the island. No drawing, no clock and no chance in here: the throw and the time come in with the action. */

export const COUNT = 30;
export type Kind = "plain" | "secret" | "boss";
export type Land = { name: string; from: number; to: number; find: string; finds: string };
export type Square = { n: number; name: string; kind: Kind; land: number; need: number };

export const LANDS: Land[] = [
  { name: "The beach", from: 1, to: 8, find: "shell", finds: "shells" },
  { name: "Moss side", from: 9, to: 16, find: "toadstool", finds: "toadstools" },
  { name: "Lavender rock", from: 17, to: 24, find: "crystal", finds: "crystals" },
  { name: "The snow", from: 25, to: 30, find: "snow bell", finds: "snow bells" },
];

const NAMES = [
  "Wet feet",
  "Bucket and spade",
  "Under the parasol",
  "Two palms",
  "The sock drawer",
  "Warm sand",
  "Low tide",
  "The crab in charge",
  "First green",
  "Toadstool ring",
  "Behind the hedge",
  "The quiet cellar",
  "Roots everywhere",
  "Soft landing",
  "Acorn weather",
  "The badger at the gate",
  "Purple gravel",
  "Echo corner",
  "The long ledge",
  "Glitter in the dark",
  "The lost lantern",
  "Mind your head",
  "Windy step",
  "The goat who says no",
  "Cold nose",
  "Three little pines",
  "The warm cave",
  "Slippery bit",
  "Almost there",
  "The top of everything",
];
const BOSS = [8, 16, 24, 30];
/** Stars that open a secret square, if a throw does not land on it. */
const NEED: Record<number, number> = { 5: 10, 12: 24, 21: 42, 27: 54 };

export const landOf = (n: number) => LANDS.findIndex((l) => n <= l.to);
export const SQUARES: Square[] = NAMES.map((name, i) => {
  const n = i + 1;
  const kind = BOSS.includes(n) ? "boss" : n in NEED ? "secret" : "plain";
  return { n, name, kind, land: landOf(n), need: NEED[n] ?? 0 };
});

export type Dig = { n: number; dug: number[]; won: 0 | 1 | 2 | 3; ms: number };
export type State = {
  at: number;
  /** Stars per square, 0 when it has not been finished. */
  stars: number[];
  /** Best time in seconds. */
  best: number[];
  found: number[];
  ready: boolean;
  die: number;
  route: number[];
  look: number;
  dig: Dig | null;
  say: string;
};

export const START: State = {
  at: 10,
  stars: [3, 2, 3, 3, 0, 1, 3, 2, 3, 2, ...Array(20).fill(0)],
  best: [14, 19, 11, 16, 0, 38, 12, 47, 15, 21, ...Array(20).fill(0)],
  found: [],
  ready: true,
  die: 4,
  route: [],
  look: 10,
  dig: null,
  say: "",
};

export type Action =
  | { type: "look"; n: number }
  | { type: "throw"; value: number }
  | { type: "landed" }
  | { type: "start" }
  | { type: "dig"; spot: number; ms: number }
  | { type: "leave" }
  | { type: "again" };

export const total = (s: State) => s.stars.reduce((a, b) => a + b, 0);
export const landStars = (s: State, land: number) =>
  s.stars.slice(LANDS[land].from - 1, LANDS[land].to).reduce((a, b) => a + b, 0);
/** A land is clear of clouds once the boss before it is beaten. */
export const landOpen = (s: State, land: number) =>
  land === 0 || s.stars[LANDS[land - 1].to - 1] > 0;

export type Status = "clouds" | "ahead" | "shut" | "open" | "done";
export function status(s: State, n: number): Status {
  const q = SQUARES[n - 1];
  if (s.stars[n - 1]) return "done";
  if (!landOpen(s, q.land)) return "clouds";
  if (n > s.at) return "ahead";
  if (q.kind === "secret" && !s.found.includes(n) && total(s) < q.need) return "shut";
  return "open";
}

/** The squares a throw walks over. A boss that is not beaten stops the walk. */
export function route(s: State, value: number): number[] {
  const out: number[] = [];
  for (let n = s.at + 1; n <= Math.min(COUNT, s.at + value); n++) {
    out.push(n);
    if (SQUARES[n - 1].kind === "boss" && !s.stars[n - 1]) break;
  }
  return out;
}

export const sizeOf = (n: number) => (SQUARES[n - 1].kind === "boss" ? 5 : 4);
export const findsOf = (n: number) => ({ boss: 5, secret: 4, plain: 3 })[SQUARES[n - 1].kind];
/** Digs allowed for three stars and for two. More digs still finish the square. */
export const par = (n: number) => [findsOf(n) + 4, findsOf(n) + 8] as const;

/** Where things lie under the hills of a square: always the same for the same square. */
export function buried(n: number): number[] {
  const size = sizeOf(n) ** 2;
  const out: number[] = [];
  let seed = n * 7919 + 13;
  while (out.length < findsOf(n)) {
    seed = (seed * 48271) % 2147483647;
    const spot = seed % size;
    if (!out.includes(spot)) out.push(spot);
  }
  return out;
}
/** How many finds touch a hill, corners too. */
export function near(n: number, spot: number): number {
  const k = sizeOf(n);
  return buried(n).filter(
    (b) =>
      b !== spot &&
      Math.abs((b % k) - (spot % k)) < 2 &&
      Math.abs(Math.floor(b / k) - Math.floor(spot / k)) < 2,
  ).length;
}

const starWord = (n: number) => (n === 1 ? "one star" : n === 2 ? "two stars" : "three stars");
const set = <T>(list: T[], i: number, v: T) => list.map((x, j) => (j === i ? v : x));

export function reduce(s: State, a: Action): State {
  const moving = s.route.length > 0;
  switch (a.type) {
    case "look":
      return a.n < 1 || a.n > COUNT || moving ? s : { ...s, look: a.n, dig: null, say: "" };
    case "throw": {
      if (!s.ready || moving || s.at === COUNT || a.value < 1 || a.value > 6) return s;
      return {
        ...s,
        die: a.value,
        route: route(s, a.value),
        ready: false,
        dig: null,
        look: s.at,
        say: "",
      };
    }
    case "landed": {
      if (!moving) return s;
      const at = s.route[s.route.length - 1];
      const q = SQUARES[at - 1];
      const found = q.kind === "secret" ? [...s.found, at] : s.found;
      const extra =
        q.kind === "boss"
          ? " The boss stops everyone here."
          : q.kind === "secret"
            ? " You landed right on a secret, so it opens."
            : "";
      return {
        ...s,
        at,
        found,
        route: [],
        look: at,
        say: `You threw ${s.die}. Square ${at}, ${q.name}.${extra}`,
      };
    }
    case "start": {
      const st = status(s, s.look);
      if (moving || (st !== "open" && st !== "done")) return s;
      return { ...s, dig: { n: s.look, dug: [], won: 0, ms: 0 }, say: "" };
    }
    case "dig": {
      const d = s.dig;
      if (!d || d.won || d.dug.includes(a.spot) || a.spot < 0 || a.spot >= sizeOf(d.n) ** 2)
        return s;
      const dug = [...d.dug, a.spot];
      const things = buried(d.n);
      const left = things.filter((t) => !dug.includes(t)).length;
      const land = LANDS[SQUARES[d.n - 1].land];
      if (left) {
        const k = near(d.n, a.spot);
        const hit = things.includes(a.spot);
        const say = hit
          ? `A ${land.find}! ${left} to go.`
          : k
            ? `Nothing here, but ${k} close by.`
            : "Nothing here or next to it.";
        return { ...s, dig: { ...d, dug }, say };
      }
      const [three, two] = par(d.n);
      const won = dug.length <= three ? 3 : dug.length <= two ? 2 : 1;
      const first = !s.stars[d.n - 1];
      const sec = Math.max(1, Math.round(a.ms / 1000));
      const old = s.best[d.n - 1];
      const next = {
        ...s,
        stars: set(s.stars, d.n - 1, Math.max(won, s.stars[d.n - 1])),
        best: set(s.best, d.n - 1, old ? Math.min(old, sec) : sec),
        ready: s.ready || (first && d.n === s.at && d.n < COUNT),
        dig: { ...d, dug, won, ms: a.ms } as Dig,
      };
      const boss = first && SQUARES[d.n - 1].kind === "boss";
      const tail =
        first && d.n === COUNT
          ? " You stand on the top of the island."
          : boss
            ? ` The clouds over ${LANDS[landOf(d.n) + 1].name.toLowerCase()} part.`
            : next.ready && !s.ready
              ? " You can throw again."
              : "";
      return { ...next, say: `All found with ${dug.length} digs: ${starWord(won)}.${tail}` };
    }
    case "leave":
      return { ...s, dig: null, say: "" };
    case "again":
      return {
        ...START,
        at: 1,
        look: 1,
        stars: Array(COUNT).fill(0),
        best: s.best,
        ready: false,
        say: "Back on the beach. Finish square 1 to throw.",
      };
  }
}
