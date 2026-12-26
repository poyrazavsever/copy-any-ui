import { type Blob, comb, drop, swirl, TRAY, warpAll } from "./marble";

/** The inks of the shop. The page takes its accents from the same six. */
export const INK = {
  vermilion: "#e63e28",
  saffron: "#f7ac1e",
  turquoise: "#14a7a3",
  ultramarine: "#2a3cc4",
  navy: "#15204a",
  sky: "#a8d5ea",
  white: "#ffffff",
  water: "#e4eff5",
};

export type InkName = keyof typeof INK;

/** The same "chance" every time, so a pattern looks the same wherever it is drawn. */
function dice(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Fall = { inks: InkName[]; count: number; small: number; large: number };

/** Ink flicked from a brush: spread evenly, never quite in rows. */
export function shower(seed: number, falls: Fall[]) {
  const roll = dice(seed);
  const all: { x: number; y: number; r: number; ink: string }[] = [];
  for (const f of falls) {
    const turn = roll();
    for (let i = 0; i < f.count; i++) {
      const u = (turn + i * 0.7548776662) % 1;
      const v = (turn + i * 0.5698402909) % 1;
      all.push({
        x: -60 + u * (TRAY.w + 120) + (roll() - 0.5) * 60,
        y: -60 + v * (TRAY.h + 120) + (roll() - 0.5) * 60,
        r: f.small + roll() ** 1.6 * (f.large - f.small),
        ink: INK[f.inks[Math.floor(roll() * f.inks.length)]],
      });
    }
  }
  return all;
}

const rain = (seed: number, falls: Fall[]) =>
  shower(seed, falls).reduce<Blob[]>((b, d) => drop(b, d.x, d.y, d.r, d.ink), []);

export type Pattern = "battal" | "gelgit" | "comb" | "nest" | "nonpareil" | "hatip";

export const patterns: Record<Pattern | "opening", () => { water: string; blobs: Blob[] }> = {
  /* Drops, and nothing after them. */
  battal: () => ({
    water: INK.navy,
    blobs: rain(12, [
      { inks: ["ultramarine", "navy", "ultramarine"], count: 40, small: 90, large: 150 },
      { inks: ["ultramarine", "sky", "white", "navy"], count: 60, small: 40, large: 100 },
      { inks: ["white", "sky", "ultramarine", "vermilion"], count: 90, small: 12, large: 52 },
      { inks: ["white", "vermilion", "navy"], count: 90, small: 4, large: 18 },
    ]),
  }),

  /* A stylus pulled there and back, once across and once along. */
  gelgit: () => {
    let b = rain(6, [
      { inks: ["vermilion", "saffron", "white"], count: 50, small: 80, large: 130 },
      { inks: ["vermilion", "white", "navy", "saffron", "sky"], count: 80, small: 40, large: 90 },
    ]);
    b = warpAll(b, comb({ way: "right", gap: 125, from: 20, pull: 230, reach: 60, turns: true }));
    b = warpAll(b, comb({ way: "down", gap: 160, from: 60, pull: 150, reach: 70, turns: true }));
    return { water: INK.vermilion, blobs: b };
  },

  /* Combed once, straight down. */
  comb: () => {
    let b = rain(9, [
      { inks: ["turquoise", "white", "navy", "turquoise"], count: 50, small: 80, large: 130 },
      { inks: ["turquoise", "saffron", "white", "navy"], count: 80, small: 40, large: 86 },
    ]);
    b = warpAll(b, comb({ way: "right", gap: 110, from: 0, pull: 200, reach: 60, turns: true }));
    b = warpAll(b, comb({ way: "down", gap: 92, from: 10, pull: 150, reach: 32 }));
    return { water: INK.turquoise, blobs: b };
  },

  /* Combed fine, then a spiral turned into every hand's width. */
  nest: () => {
    let b = rain(22, [
      { inks: ["white", "saffron", "saffron", "ultramarine"], count: 50, small: 80, large: 130 },
      { inks: ["saffron", "vermilion", "white", "ultramarine"], count: 80, small: 40, large: 86 },
    ]);
    b = warpAll(b, comb({ way: "right", gap: 100, from: 0, pull: 220, reach: 60, turns: true }));
    b = warpAll(b, comb({ way: "down", gap: 60, from: 10, pull: 90, reach: 26 }));
    for (let row = 0; row < 5; row++)
      for (let i = 0; i < 8; i++)
        b = warpAll(b, swirl(130 + i * 240 - (row % 2) * 120, 60 + row * 215, 6, 84));
    return { water: INK.saffron, blobs: b };
  },

  /* There and back both ways, then the finest comb of the shop. */
  nonpareil: () => {
    let b = rain(35, [
      { inks: ["navy", "white", "vermilion", "sky"], count: 54, small: 80, large: 130 },
      { inks: ["white", "navy", "sky", "vermilion", "white"], count: 90, small: 40, large: 86 },
    ]);
    b = warpAll(b, comb({ way: "down", gap: 170, from: 0, pull: 200, reach: 80, turns: true }));
    b = warpAll(b, comb({ way: "right", gap: 130, from: 0, pull: 190, reach: 70, turns: true }));
    b = warpAll(b, comb({ way: "down", gap: 44, from: 6, pull: 74, reach: 16 }));
    return { water: INK.navy, blobs: b };
  },

  /* Drops set inside drops, then drawn with a needle into small flowers. */
  hatip: () => {
    let b = rain(3, [
      { inks: ["sky", "white"], count: 110, small: 24, large: 60 },
      { inks: ["turquoise", "white", "sky"], count: 260, small: 3, large: 15 },
    ]);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 7; i++) {
        const x = 150 + i * 280 - (row % 2) * 140;
        const y = 110 + row * 262;
        const inks = (
          (row * 2 + i) % 3 ? ["navy", "white", "vermilion"] : ["vermilion", "white", "saffron"]
        ) as InkName[];
        for (const [k, r] of [92, 62, 52].entries()) b = drop(b, x, y, r, INK[inks[k]]);
        b = warpAll(b, petals(x, y, 5, 0.42, row * 1.3 + i * 0.8));
      }
    return { water: INK.sky, blobs: b };
  },

  opening: () => {
    let b = rain(80, [
      { inks: ["ultramarine", "white", "vermilion", "water"], count: 40, small: 90, large: 150 },
      {
        inks: ["saffron", "turquoise", "white", "navy", "vermilion"],
        count: 64,
        small: 40,
        large: 100,
      },
      { inks: ["vermilion", "white", "ultramarine", "saffron"], count: 40, small: 10, large: 44 },
    ]);
    b = warpAll(b, comb({ way: "right", gap: 210, from: 80, pull: 420, reach: 110, turns: true }));
    b = warpAll(b, swirl(1180, 420, 5.2, 210));
    b = warpAll(b, swirl(420, 620, -4.4, 180));
    return { water: INK.water, blobs: b };
  },
};

/** A needle drawn in from the rim of a drop towards its middle, `n` times. */
function petals(cx: number, cy: number, n: number, depth: number, turn: number) {
  return (x: number, y: number, to: Float32Array) => {
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const near = Math.exp(-(((d - 100) / 90) ** 2));
    const k = 1 - depth * near * Math.abs(Math.cos((a * n) / 2 + turn)) ** 7 * Math.min(1, d / 40);
    to[0] = cx + dx * k;
    to[1] = cy + dy * k;
  };
}
