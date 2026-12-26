/* The whole game in one place. Connect your own by giving `start` your stock and book,
   and by reading `made` after "collect". No drawing and no clock in here: time comes in as "tick". */

import { ingredientOf, ingredients, type Mix, potionOf, potions } from "./potions";

export const POT_HOLDS = 8;
export const DROPS = 16;
/** Drops 0 to 3 run misty, 4 to 11 shine, the rest are dull. */
export const SHINE = [4, 12] as const;
export const DROP_EVERY = 0.62;
/** Colder than this and nothing climbs over the neck. */
export const DRIPS_FROM = 18;
/** How close the colour has to come before it counts as that potion. */
export const CLOSE = 0.8;

export type Result = {
  potion: string | null;
  quality: number;
  colour: number;
  heat: number;
  caught: number;
  fresh: boolean;
};

export type Brew = {
  stock: Record<string, number>;
  /** What went into the pot, in order. */
  pot: string[];
  /** The page the book lies open at. */
  page: string;
  /** What you set, and what the pot has reached. */
  flame: number;
  temp: number;
  phase: "mix" | "drip" | "done";
  bottle: boolean;
  /** Seconds until the next drop lands. */
  wait: number;
  /** Every drop so far: true if the bottle was there. */
  drops: boolean[];
  warmth: number;
  known: string[];
  made: Record<string, { count: number; best: number }>;
  result: Result | null;
};

export type Action =
  | { type: "add"; id: string }
  | { type: "back" }
  | { type: "page"; id: string }
  | { type: "flame"; to: number }
  | { type: "distil" }
  | { type: "bottle"; in?: boolean }
  | { type: "tick"; seconds: number }
  | { type: "collect" }
  | { type: "gather" };

export const start: Brew = {
  stock: {
    ...Object.fromEntries(ingredients.map((i) => [i.id, i.stock])),
    moonfern: 3,
    thistle: 2,
  },
  pot: ["moonfern", "thistle"],
  page: "frog",
  flame: 24,
  temp: 24,
  phase: "mix",
  bottle: false,
  wait: 0,
  drops: [],
  warmth: 0,
  known: potions.filter((p) => !p.rumour).map((p) => p.id),
  made: { frog: { count: 1, best: 71 }, night: { count: 2, best: 88 } },
  result: null,
};

export const mixOf = (pot: string[]): Mix =>
  pot.reduce<Mix>(
    (m, id) => {
      const g = ingredientOf(id).gives;
      return [m[0] + g[0], m[1] + g[1], m[2] + g[2]];
    },
    [0, 0, 0],
  );

/** 1 when both have the same proportions, 0 when they share nothing. */
export function likeness(a: Mix, b: Mix) {
  const x = a[0] + a[1] + a[2];
  const y = b[0] + b[1] + b[2];
  if (!x || !y) return 0;
  const off = a.reduce((d, v, i) => d + Math.abs(v / x - b[i] / y), 0) / 2;
  return Math.max(0, 1 - off * 1.6);
}

/** The potion this mix is closest to, if it is close enough to be one. */
export function reads(mix: Mix) {
  const best = potions
    .map((p) => ({ id: p.id, like: likeness(mix, p.parts) }))
    .sort((a, b) => b.like - a.like)[0];
  return best.like >= CLOSE ? best : null;
}

/** 1 inside the band, falling to 0 within twenty degrees of it. */
export const suits = (temp: number, [from, to]: readonly [number, number]) =>
  Math.max(0, 1 - Math.max(from - temp, temp - to, 0) / 20);

export const dropKind = (n: number) => (n < SHINE[0] ? "misty" : n < SHINE[1] ? "shine" : "dull");

/** How much good is in the bottle, 0 to 1. A bad drop spoils a good one. */
function caughtOf(drops: boolean[]) {
  const good = drops.filter((d, i) => d && dropKind(i) === "shine").length;
  const bad = drops.filter(Boolean).length - good;
  return Math.max(0, good - bad) / (SHINE[1] - SHINE[0]);
}

function finish(s: Brew): Brew {
  const mix = mixOf(s.pot);
  const hit = s.drops.some(Boolean) ? reads(mix) : null;
  const colour = hit?.like ?? likeness(mix, potionOf(s.page).parts);
  const heat = s.warmth / DROPS;
  const caught = caughtOf(s.drops);
  const quality = hit ? Math.round((colour * 0.5 + heat * 0.3 + caught * 0.2) * 100) : 0;
  const fresh = !!hit && !s.known.includes(hit.id);
  return {
    ...s,
    phase: "done",
    flame: 0,
    result: { potion: hit?.id ?? null, quality, colour, heat, caught, fresh },
    known: fresh && hit ? [...s.known, hit.id] : s.known,
    page: hit?.id ?? s.page,
  };
}

function tick(s: Brew, seconds: number): Brew {
  const temp = s.temp + (s.flame - s.temp) * (1 - Math.exp(-seconds * 0.7));
  const next = { ...s, temp: Math.abs(temp - s.flame) < 0.15 ? s.flame : temp };
  if (s.phase !== "drip" || temp < DRIPS_FROM) return next;
  next.wait -= seconds;
  if (next.wait > 0) return next;
  const hit = reads(mixOf(s.pot));
  next.warmth += suits(temp, potionOf(hit?.id ?? s.page).heat);
  next.drops = [...s.drops, s.bottle];
  next.wait += DROP_EVERY;
  return next.drops.length === DROPS ? finish(next) : next;
}

export function play(s: Brew, a: Action): Brew {
  switch (a.type) {
    case "add":
      if (s.phase !== "mix" || s.pot.length >= POT_HOLDS || !s.stock[a.id]) return s;
      return {
        ...s,
        pot: [...s.pot, a.id],
        stock: { ...s.stock, [a.id]: s.stock[a.id] - 1 },
        temp: Math.max(0, s.temp - 2.5),
      };
    case "back": {
      const id = s.pot.at(-1);
      if (s.phase !== "mix" || !id) return s;
      return { ...s, pot: s.pot.slice(0, -1), stock: { ...s.stock, [id]: s.stock[id] + 1 } };
    }
    case "page":
      return s.phase === "drip" ? s : { ...s, page: a.id };
    case "flame":
      return { ...s, flame: Math.min(100, Math.max(0, a.to)) };
    case "distil":
      if (s.phase !== "mix" || !s.pot.length) return s;
      return {
        ...s,
        phase: "drip",
        bottle: false,
        wait: 1.6,
        drops: [],
        warmth: 0,
      };
    case "bottle":
      return s.phase === "drip" ? { ...s, bottle: a.in ?? !s.bottle } : s;
    case "tick":
      return tick(s, a.seconds);
    case "collect": {
      if (s.phase !== "done") return s;
      const r = s.result;
      const old = r?.potion ? s.made[r.potion] : undefined;
      return {
        ...s,
        phase: "mix",
        pot: [],
        bottle: false,
        result: null,
        flame: 24,
        drops: [],
        made: r?.potion
          ? {
              ...s.made,
              [r.potion]: {
                count: (old?.count ?? 0) + 1,
                best: Math.max(old?.best ?? 0, r.quality),
              },
            }
          : s.made,
      };
    }
    case "gather":
      return {
        ...s,
        stock: Object.fromEntries(ingredients.map((i) => [i.id, Math.max(s.stock[i.id], i.stock)])),
      };
  }
}

export const grade = (q: number) =>
  q >= 90 ? "Flawless" : q >= 75 ? "Fine" : q >= 55 ? "Drinkable" : "Murky";

export const heatWord = (t: number) =>
  t < 18 ? "Cold" : t < 36 ? "Warm" : t < 56 ? "Simmering" : t < 78 ? "Rolling" : "Roaring";
