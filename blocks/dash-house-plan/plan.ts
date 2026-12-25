/*
 * The house, measured in metres. North is up, x runs to the east, y to the south. Everything the
 * painter, the light and the page need to agree on lives here.
 */

export const HOUSE = { w: 20, h: 12.6 };
/** The garden around it, so that wide windows never run out of ground. */
export const GROUND = { x: -16, y: -8, w: 52, h: 29 };

export const OPEN = 8;
export const CLOSE = 22;

export type Rect = [x: number, y: number, w: number, h: number];
/** The rooms, and the yard: a lamp without shadows stays inside the one it hangs in. */
export const rooms: Rect[] = [
  [0, 0, 11, 5.2],
  [11, 0, 9, 5.2],
  [0, 5.2, 20, 1.4],
  [0, 6.6, 7.4, 6],
  [7.4, 6.6, 5.2, 6.4],
  [12.6, 6.6, 3.7, 3.2],
  [16.3, 6.6, 3.7, 3.2],
  [12.6, 9.8, 7.4, 2.8],
];
export type Gap = { at: number; len: number; kind: "door" | "window" };
export type Wall = {
  x: number;
  y: number;
  len: number;
  down?: boolean;
  thick: number;
  gaps: Gap[];
};

const door = (at: number, len = 1.2): Gap => ({ at, len, kind: "door" });
const glass = (at: number, len: number): Gap => ({ at, len, kind: "window" });

export const walls: Wall[] = [
  // Outside
  {
    x: 0,
    y: 0,
    len: 20,
    thick: 0.26,
    gaps: [glass(0.9, 2.3), glass(4.2, 2.3), glass(7.5, 2.3), glass(11.8, 2.3), glass(15.2, 2.3)],
  },
  {
    x: 0,
    y: 0,
    len: 12.6,
    down: true,
    thick: 0.26,
    gaps: [glass(1.4, 2.4), door(5.3, 1.3), glass(8, 3.4)],
  },
  {
    x: 20,
    y: 0,
    len: 12.6,
    down: true,
    thick: 0.26,
    gaps: [glass(5.4, 1), glass(7.2, 1.9), glass(10.4, 1.5)],
  },
  { x: 0, y: 12.6, len: 7.4, thick: 0.26, gaps: [glass(1.2, 2.2), glass(4.4, 2.2)] },
  { x: 12.6, y: 12.6, len: 7.4, thick: 0.26, gaps: [glass(0.9, 2.3), glass(4.2, 2.3)] },
  { x: 7.4, y: 6.6, len: 6, down: true, thick: 0.26, gaps: [door(1.2, 1.5), glass(3.4, 2)] },
  { x: 12.6, y: 6.6, len: 6, down: true, thick: 0.26, gaps: [glass(0.6, 2), glass(3.7, 1.7)] },
  {
    x: 7.4,
    y: 6.6,
    len: 5.2,
    thick: 0.26,
    gaps: [glass(0.5, 1.2), door(1.9, 1.4), glass(3.5, 1.2)],
  },
  // Inside
  { x: 0, y: 5.2, len: 11, thick: 0.13, gaps: [door(1.1, 1.3), door(6.4, 2.2)] },
  { x: 11, y: 5.2, len: 9, thick: 0.13, gaps: [door(1.7, 1.3)] },
  { x: 11, y: 0, len: 5.2, down: true, thick: 0.13, gaps: [] },
  { x: 0, y: 6.6, len: 7.4, thick: 0.13, gaps: [door(2.6, 2.4)] },
  { x: 12.6, y: 6.6, len: 7.4, thick: 0.13, gaps: [door(2.2, 1), door(4.3, 1)] },
  { x: 16.3, y: 6.6, len: 3.2, down: true, thick: 0.13, gaps: [] },
  { x: 12.6, y: 9.8, len: 7.4, thick: 0.13, gaps: [door(3.1, 1.2)] },
];

export type Spot = { x: number; y: number; face: number };
export type Seat = {
  id: string;
  name: string;
  room: string;
  note: string;
  /** Middle of the table and the way its owner looks: 0 is north, turning with the clock. */
  x: number;
  y: number;
  face: number;
  round?: boolean;
  spots: Spot[];
};

const DEG = Math.PI / 180;
/** From the table's own directions (right, back) to the floor. */
export const place = (at: { x: number; y: number; face: number }, right: number, back: number) => {
  const c = Math.cos(at.face * DEG);
  const s = Math.sin(at.face * DEG);
  return { x: at.x + right * c - back * s, y: at.y + right * s + back * c };
};

const desk = (n: number, room: string, note: string, x: number, y: number, face = 0): Seat => ({
  id: `d${n}`,
  name: `Desk ${n}`,
  room,
  note,
  x,
  y,
  face,
  spots: [{ ...place({ x, y, face }, 0, 0.7), face }],
});
const table = (id: string, name: string, x: number, y: number): Seat => ({
  id,
  name,
  room: "Meeting room",
  note: "four chairs",
  x,
  y,
  face: 0,
  round: true,
  spots: [225, 315, 45, 135].map((face) => ({ ...place({ x, y, face }, 0, 1.06), face })),
});

export const seats: Seat[] = [
  desk(1, "Long room", "north window", 2.05, 0.74),
  desk(2, "Long room", "north window", 5.35, 0.74),
  desk(3, "Long room", "north window", 8.65, 0.74),
  desk(4, "Long room", "by the fern", 2.05, 3.3),
  desk(5, "Long room", "in the middle", 5.35, 3.3),
  desk(6, "Long room", "near the door", 8.65, 3.3),
  desk(7, "Reading room", "north window", 12.95, 0.74),
  desk(8, "Reading room", "north window", 16.35, 0.74),
  desk(9, "Reading room", "on the rug", 14.55, 3.35, 90),
  desk(10, "Reading room", "on the rug", 15.35, 3.35, 270),
  desk(11, "Workshop", "garden window", 14.65, 11.86, 180),
  desk(12, "Workshop", "garden window", 17.95, 11.86, 180),
  table("fig", "Fig", 14.45, 8.2),
  table("elder", "Elder", 18.15, 8.2),
];

export type Person = {
  name: string;
  shirt: string;
  hair: string;
  cut: "short" | "bun" | "long" | "cap";
};
export const people = {
  mira: { name: "Mira Holt", shirt: "#d9694f", hair: "#5a3324", cut: "bun" },
  jonas: { name: "Jonas Beck", shirt: "#e8e0cd", hair: "#c59a5c", cut: "short" },
  adaeze: { name: "Adaeze Obi", shirt: "#e0b13f", hair: "#241a18", cut: "bun" },
  tomas: { name: "Tomas Reyes", shirt: "#5f8f8b", hair: "#30221d", cut: "short" },
  lin: { name: "Lin Zhou", shirt: "#c98aa0", hair: "#1d1b1f", cut: "long" },
  petra: { name: "Petra Novak", shirt: "#7d9ec0", hair: "#d8b878", cut: "long" },
  samir: { name: "Samir Haddad", shirt: "#e8e0cd", hair: "#d9694f", cut: "cap" },
  elif: { name: "Elif Kaya", shirt: "#b7d3b0", hair: "#4a2a20", cut: "long" },
  owen: { name: "Owen Price", shirt: "#d9694f", hair: "#8b8781", cut: "short" },
  freya: { name: "Freya Lund", shirt: "#4f7a9c", hair: "#e0c48c", cut: "bun" },
  kofi: { name: "Kofi Mensah", shirt: "#e0b13f", hair: "#221917", cut: "short" },
  ines: { name: "Ines Duarte", shirt: "#e6a493", hair: "#38241d", cut: "bun" },
  ravi: { name: "Ravi Nair", shirt: "#8fb0c9", hair: "#1f1a1b", cut: "short" },
  clara: { name: "Clara Voss", shirt: "#cfc4e0", hair: "#a35b32", cut: "long" },
  hugo: { name: "Hugo Lemaire", shirt: "#6f9a6a", hair: "#e8e0cd", cut: "cap" },
  yuki: { name: "Yuki Mori", shirt: "#e8e0cd", hair: "#1d1b1f", cut: "short" },
  nadia: { name: "Nadia Petrov", shirt: "#c5563f", hair: "#caa36a", cut: "long" },
  ben: { name: "Ben Ashby", shirt: "#d8c9a8", hair: "#6b4430", cut: "short" },
  you: { name: "You", shirt: "#ffdc8c", hair: "#3a2a24", cut: "short" },
} satisfies Record<string, Person>;
export type Who = keyof typeof people;
export const everyone = Object.keys(people) as Who[];

export type Booking = { seat: string; who: Who[]; from: number; to: number };
export const bookings: Booking[] = [
  { seat: "d1", who: ["jonas"], from: 8.5, to: 13 },
  { seat: "d1", who: ["nadia"], from: 17, to: 21 },
  { seat: "d2", who: ["lin"], from: 9, to: 17.5 },
  { seat: "d3", who: ["owen"], from: 10, to: 20 },
  { seat: "d4", who: ["petra"], from: 8, to: 16 },
  { seat: "d5", who: ["samir"], from: 12, to: 19.5 },
  { seat: "d6", who: ["freya"], from: 9.5, to: 18 },
  { seat: "d7", who: ["elif"], from: 14, to: 21.5 },
  { seat: "d8", who: ["clara"], from: 9, to: 15 },
  { seat: "d9", who: ["kofi"], from: 10, to: 18 },
  { seat: "d10", who: ["ines"], from: 16, to: 20.5 },
  { seat: "d11", who: ["hugo"], from: 11, to: 22 },
  { seat: "d12", who: ["yuki"], from: 9, to: 17 },
  { seat: "fig", who: ["mira", "tomas", "adaeze"], from: 10, to: 11.5 },
  { seat: "fig", who: ["ravi", "ben", "mira"], from: 18, to: 20 },
  { seat: "elder", who: ["adaeze", "tomas", "ben", "ravi"], from: 14, to: 16 },
];

export const at = (list: Booking[], seat: string, hour: number) =>
  list.find((b) => b.seat === seat && b.from <= hour && hour < b.to);

export const heads = (list: Booking[], hour: number) =>
  list.reduce((n, b) => n + (b.from <= hour && hour < b.to ? b.who.length : 0), 0);

/** The next stretch nobody has booked, from this hour on. */
export function free(list: Booking[], seat: string, hour: number) {
  const mine = list.filter((b) => b.seat === seat).sort((a, b) => a.from - b.from);
  let from = Math.max(OPEN, Math.floor(hour * 2) / 2);
  for (const b of mine) {
    if (b.to <= from) continue;
    if (b.from > from) return { from, to: b.from };
    from = b.to;
  }
  return from < CLOSE ? { from, to: CLOSE } : null;
}

export const clock = (hour: number) => {
  const m = Math.round(hour * 60);
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
};

/** Lamps that do not belong to a table: they come on by themselves when it gets dark. */
export const lanterns = [
  { x: 1.6, y: 5.9, z: 2.1, power: 0.5 },
  { x: 10, y: 5.9, z: 2.1, power: 0.5 },
  { x: 3.9, y: 9.7, z: 1.9, power: 1.15 },
  { x: 8.35, y: 8.1, z: 1, power: 0.42 },
  { x: 11.7, y: 11.7, z: 1, power: 0.42 },
  { x: -2.6, y: 7, z: 1, power: 0.42 },
];

export type Tree = [x: number, y: number, r: number, tone: number];
export const trees: Tree[] = [
  [10, 9.9, 1.25, 1],
  [-2.2, 1.2, 1.7, 0],
  [-4.6, 3, 1.3, 2],
  [-1.9, 10.9, 1.5, 1],
  [-4.4, 9.6, 1.1, 0],
  [-5.2, 13, 2, 2],
  [-1.6, 14.6, 1.2, 0],
  [3, 15, 1.6, 2],
  [6.8, 14.4, 1, 1],
  [10.2, 15.4, 1.8, 0],
  [14.6, 14.7, 1.1, 2],
  [18.2, 15.4, 1.7, 1],
  [21.9, 13.6, 1.4, 0],
  [22.3, 9.3, 1.2, 2],
  [22.6, 5.2, 1.6, 0],
  [21.9, 1.6, 1.1, 1],
  [24.8, -0.8, 1.9, 2],
  [20.4, -2.4, 1.4, 0],
  [16.4, -2.2, 1, 1],
  [12.6, -2.7, 1.6, 2],
  [8.4, -2.2, 0.95, 0],
  [4.8, -2.9, 1.5, 1],
  [1.6, -2, 0.9, 2],
  [-6.4, -2.6, 1.9, 0],
  [-7.6, 6.8, 1.6, 1],
  [-10, 2.4, 2, 2],
  [-9.6, 11, 1.8, 0],
  [-12.6, 7, 2, 1],
  [-13, -3, 2.2, 0],
  [-12.4, 15, 2.2, 2],
  [-7.6, 17.4, 2, 1],
  [25.8, 11.6, 2, 1],
  [26.6, 3.6, 1.5, 2],
  [28.6, 8, 1.9, 0],
  [30.4, -2, 2.2, 1],
  [31.2, 13.8, 2.3, 2],
  [33.6, 5, 2, 0],
  [26, 17.4, 2, 0],
  [20.6, 18.8, 2, 2],
  [13.4, 19, 2.1, 1],
  [5.2, 18.8, 2, 0],
  [-1.2, 18.9, 2, 2],
  [15.6, -6, 1.9, 0],
  [8, -6, 2, 2],
  [0.4, -6, 1.9, 1],
  [23, -6, 1.9, 1],
];
