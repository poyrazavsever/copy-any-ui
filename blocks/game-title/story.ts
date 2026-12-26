/*
 * Everything a game has to fill in: its places, saves, chapters and settings.
 * The title screen reads this file and hands back a `TitleState`.
 */
import type { SheetId } from "./sheets";

export type SetId = "ferry" | "rock" | "whale" | "works" | "backstage" | "asleep" | "unpainted";

export interface Layer {
  id: SheetId;
  /** How far behind the front edge the sheet stands, in units of the drawing. */
  depth: number;
  /** Rocks about a point: degrees, seconds for one swing, and the point. */
  rock?: { by: number; every: number; at: [number, number]; lift?: number };
  /** Turns about a point: degrees a second. */
  turn?: { by: number; at: [number, number] };
}

export interface StageSet {
  layers: Layer[];
  /** Light that reaches every sheet, then the colour and place (x, y, in front) of the lamp. */
  room: [number, number, number];
  lamp: [number, number, number];
  at: [number, number, number];
  /** Halos around things that shine: x, y, radius, depth. */
  halos: [number, number, number, number][];
}

export const sets: Record<SetId, StageSet> = {
  ferry: {
    layers: [
      { id: "duskSky", depth: 620 },
      { id: "duskCoast", depth: 440 },
      { id: "town", depth: 290 },
      { id: "boat", depth: 170, rock: { by: 1.6, every: 5.2, at: [740, 860], lift: 7 } },
      { id: "duskSea", depth: 70 },
    ],
    room: [0.74, 0.66, 0.68],
    lamp: [0.44, 0.38, 0.28],
    at: [640, 250, 420],
    halos: [
      [770, 540, 330, 620],
      [849, 700, 150, 170],
      [1026, 614, 120, 290],
    ],
  },
  rock: {
    layers: [
      { id: "dawnSky", depth: 620 },
      { id: "dawnSea", depth: 460 },
      { id: "rock", depth: 300 },
      { id: "keeper", depth: 160 },
      { id: "dawnWaves", depth: 60 },
    ],
    room: [0.72, 0.76, 0.72],
    lamp: [0.4, 0.36, 0.26],
    at: [1180, 160, 460],
    halos: [
      [930, 264, 360, 300],
      [704, 715, 150, 160],
    ],
  },
  whale: {
    layers: [
      { id: "nightSky", depth: 620 },
      { id: "whaleSea", depth: 470 },
      { id: "whale", depth: 310, rock: { by: 1.1, every: 8, at: [890, 900], lift: 10 } },
      { id: "rower", depth: 150, rock: { by: 2, every: 4.6, at: [1200, 890], lift: 6 } },
      { id: "whaleWaves", depth: 60 },
    ],
    room: [0.6, 0.72, 0.74],
    lamp: [0.42, 0.42, 0.32],
    at: [1130, 200, 380],
    halos: [
      [1130, 270, 360, 620],
      [1275, 782, 130, 150],
    ],
  },
  works: {
    layers: [
      { id: "worksWall", depth: 620 },
      { id: "gearBig", depth: 440, turn: { by: 7, at: [1130, 560] } },
      { id: "gearSmall", depth: 340, turn: { by: 14.85, at: [700, 318] } },
      { id: "gearMid", depth: 230, turn: { by: -9.7, at: [662, 640] } },
      { id: "lens", depth: 80 },
    ],
    room: [0.68, 0.72, 0.66],
    lamp: [0.46, 0.42, 0.28],
    at: [560, 180, 360],
    halos: [[900, 450, 420, 620]],
  },
  backstage: {
    layers: [
      { id: "backWall", depth: 560 },
      { id: "backs", depth: 320 },
      { id: "bench", depth: 90 },
    ],
    room: [0.6, 0.55, 0.55],
    lamp: [0.56, 0.5, 0.36],
    at: [900, 296, 120],
    halos: [[900, 296, 330, 540]],
  },
  asleep: {
    layers: [
      { id: "sleepSky", depth: 620 },
      { id: "sleepHill", depth: 360 },
      { id: "sleepShore", depth: 110 },
    ],
    room: [0.58, 0.66, 0.74],
    lamp: [0.34, 0.38, 0.34],
    at: [690, 180, 360],
    halos: [
      [700, 290, 300, 620],
      [1216, 562, 90, 360],
    ],
  },
  unpainted: {
    layers: [
      { id: "blankSky", depth: 560 },
      { id: "blankHills", depth: 320 },
      { id: "blankFront", depth: 100 },
    ],
    room: [0.62, 0.7, 0.68],
    lamp: [0.3, 0.3, 0.24],
    at: [700, 150, 420],
    halos: [],
  },
};

export interface Chapter {
  number: string;
  name: string;
  set: SetId;
  open: boolean;
}

export const chapters: Chapter[] = [
  { number: "One", name: "The lamp goes out", set: "rock", open: true },
  { number: "Two", name: "The whale road", set: "whale", open: true },
  { number: "Three", name: "The ferry steps", set: "ferry", open: true },
  { number: "Four", name: "The moss stairs", set: "unpainted", open: false },
  { number: "Five", name: "Oddskerry", set: "unpainted", open: false },
];

export interface Save {
  name: string;
  chapter: number;
  done: number;
  time: string;
}

export type Action = "up" | "down" | "left" | "right" | "open" | "back";

export const actions: { id: Action; name: string }[] = [
  { id: "up", name: "Up" },
  { id: "down", name: "Down" },
  { id: "left", name: "Left" },
  { id: "right", name: "Right" },
  { id: "open", name: "Open" },
  { id: "back", name: "Back" },
];

export type Keys = Record<Action, string>;

export const firstKeys: Keys = {
  up: "ArrowUp",
  down: "ArrowDown",
  left: "ArrowLeft",
  right: "ArrowRight",
  open: "Enter",
  back: "Escape",
};

/** What the title screen knows. Keep it, save it, or start it from your own game. */
export interface TitleState {
  saves: (Save | null)[];
  /** The slot the game continues from. */
  last: number;
  sound: number;
  size: "Small" | "Normal" | "Large";
  keys: Keys;
}

export const firstState: TitleState = {
  saves: [
    { name: "Wren", chapter: 2, done: 41, time: "3 h 12 min" },
    { name: "Second try", chapter: 0, done: 8, time: "26 min" },
    null,
  ],
  last: 0,
  sound: 0,
  size: "Normal",
  keys: firstKeys,
};

export const credits = [
  ["Story", "Maud Ellery"],
  ["Sets and paper", "Tobin Achterberg"],
  ["Code", "Ilse Fennimore"],
  ["Music", "Ravi Quillon"],
  ["Rope and curtains", "Odette Marsh"],
];

const names: Record<string, string> = {
  ArrowUp: "↑",
  ArrowDown: "↓",
  ArrowLeft: "←",
  ArrowRight: "→",
  Escape: "Esc",
  " ": "Space",
};

export const keyName = (key: string) => names[key] ?? (key.length === 1 ? key.toUpperCase() : key);

/** Gives an action a new key. If another action had it, the two swap. */
export function rebind(keys: Keys, action: Action, key: string): Keys {
  const value = key.length === 1 ? key.toLowerCase() : key;
  const other = actions.find((a) => a.id !== action && keys[a.id] === value);
  return { ...keys, ...(other ? { [other.id]: keys[action] } : {}), [action]: value };
}
