/* The daily box: five panels, three rewards, seven days. Everything a game has to know is here. */

export type PanelId = "right" | "sill" | "left" | "front" | "lid";

export type Panel = {
  id: PanelId;
  name: string;
  /** How it goes, for the hint. */
  way: string;
  /** Unit direction and length of its groove. x right, y up, z towards you. */
  slide: readonly [number, number, number];
  /** Turn of the box that shows it best, in degrees. */
  turn: number;
};

/** In the order they give way. Each one holds the next. */
export const panels: Panel[] = [
  { id: "right", name: "Right end", way: "up", slide: [0, 0.27, 0], turn: -34 },
  { id: "sill", name: "Lower bar", way: "to the right", slide: [0.36, 0, 0], turn: -22 },
  { id: "left", name: "Left end", way: "to the back", slide: [0, 0, -0.32], turn: 44 },
  { id: "front", name: "Front", way: "to the left", slide: [-0.32, 0, 0], turn: 20 },
  { id: "lid", name: "Lid", way: "to the left", slide: [-1.2, 0, 0], turn: -26 },
];

/** The order the buttons stand in: as the box does, so they give nothing away. */
export const around: PanelId[] = ["left", "lid", "front", "sill", "right"];

export type Rarity = "Common" | "Fine" | "Rare";
export type Reward = { name: string; what: string; rarity: Rarity };

/** Lowest to highest, the order they rise in. */
export const rewards: Reward[] = [
  { name: "Forty acorns", what: "Spend them anywhere", rarity: "Common" },
  { name: "Humming top", what: "Spins for a whole level", rarity: "Fine" },
  { name: "Harbour bell", what: "Calls your boat to you", rarity: "Rare" },
];

/** Everything that can be in a box, told before anybody opens one. */
export const inside: { rarity: Rarity; things: string[] }[] = [
  { rarity: "Common", things: ["Forty acorns", "Three candles", "Ball of string"] },
  { rarity: "Fine", things: ["Humming top", "Paper lantern", "Folding ladder"] },
  { rarity: "Rare", things: ["Harbour bell", "Glass compass", "Moth cloak"] },
];

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type Chest = {
  /** How many panels have given way; at five the box is open. */
  moved: number;
  phase: "shut" | "open" | "taken";
  /** Which day of the seven this is, and the ones already collected. */
  today: number;
  taken: number[];
  /** What the last push did, for the line of text. */
  said: "start" | "moved" | "back" | "held" | "hint" | "open" | "skipped" | "taken";
};

export type Action =
  | { type: "push"; id: PanelId }
  | { type: "hint" }
  | { type: "skip" }
  | { type: "take" }
  | { type: "again" };

export const start: Chest = { moved: 0, phase: "shut", today: 3, taken: [0, 1, 2], said: "start" };

/** 1 if a push would move the panel on, -1 if it would slide home again, 0 if it is held. */
export function gives(c: Chest, id: PanelId) {
  const i = panels.findIndex((p) => p.id === id);
  if (c.phase !== "shut") return 0;
  return i === c.moved ? 1 : i === c.moved - 1 ? -1 : 0;
}

export function play(c: Chest, a: Action): Chest {
  switch (a.type) {
    case "push": {
      if (c.phase !== "shut") return c;
      const way = gives(c, a.id);
      if (!way) return { ...c, said: "held" };
      const moved = c.moved + way;
      if (moved === panels.length) return { ...c, moved, phase: "open", said: "open" };
      return { ...c, moved, said: way > 0 ? "moved" : "back" };
    }
    case "hint":
      return c.phase === "shut" ? { ...c, said: "hint" } : c;
    case "skip":
      return c.phase === "shut"
        ? { ...c, moved: panels.length, phase: "open", said: "skipped" }
        : c;
    case "take":
      return c.phase === "open"
        ? { ...c, phase: "taken", taken: [...c.taken, c.today], said: "taken" }
        : c;
    case "again":
      return start;
  }
}

const left = ["Five", "Four", "Three", "Two", "One"];

export function line(c: Chest) {
  const next = panels[c.moved];
  switch (c.said) {
    case "start":
      return "Five panels slide, one after the other. One is loose already.";
    case "moved":
      return `Click. ${left[c.moved]} to go.`;
    case "back":
      return "Back where it was.";
    case "held":
      return "That one is held by another. Try somewhere else.";
    case "hint":
      return `Try the ${next.name.toLowerCase()}: push it ${next.way}.`;
    case "open":
      return "Open! These are yours.";
    case "skipped":
      return "Straight to the good part. These are yours.";
    case "taken":
      return "All packed. The next box comes tomorrow, and it waits if you are late.";
  }
}
