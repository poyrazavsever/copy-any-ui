/** Rooms, rates and the diary of the studio. The plan is drawn at 60 units to a metre. */

export type Box = { x: number; y: number; w: number; h: number };
export type RoomId = "slip" | "boiler" | "rope";
export type Room = {
  id: RoomId;
  name: string;
  size: string;
  /** Seconds until a clap has died away. */
  echo: number;
  short: string;
  sound: string;
  /** Pounds for half a day. */
  half: number;
  box: Box;
  /** Where the clap happens on the plan. */
  clap: [number, number];
  taken: string[];
};

export const ROOMS: Room[] = [
  {
    id: "slip",
    name: "The Slip",
    size: "9.6 by 7.2 m, six metres to the roof",
    echo: 1.6,
    short: "Boats came in here. Now it is the piano.",
    sound:
      "Wood on all sides. Notes stay a moment, then make room for the next one. Piano, strings, a choir of twenty.",
    half: 190,
    box: { x: 20, y: 224, w: 576, h: 432 },
    clap: [200, 560],
    taken: [
      "1a",
      "1p",
      "2a",
      "6p",
      "7a",
      "7p",
      "9p",
      "12a",
      "14a",
      "14p",
      "16p",
      "20a",
      "21a",
      "21p",
      "23p",
      "27a",
      "28a",
      "28p",
      "30p",
    ],
  },
  {
    id: "boiler",
    name: "The Boiler House",
    size: "5.4 by 3.2 m, brick and iron",
    echo: 2.9,
    short: "Long, bright and a little rude.",
    sound: "Bare brick. Everything rings. Put an amplifier or one snare drum in it and stand back.",
    half: 90,
    box: { x: 20, y: 20, w: 324, h: 192 },
    clap: [110, 130],
    taken: ["2p", "5a", "6a", "8p", "13a", "13p", "15a", "19p", "22a", "24a", "26p", "29a"],
  },
  {
    id: "rope",
    name: "The Rope Store",
    size: "3.2 by 2.8 m, wool on the walls",
    echo: 0.2,
    short: "You hear your own collar.",
    sound:
      "No echo at all. For a voice, close, late at night, or for anything you want to place somewhere else later.",
    half: 70,
    box: { x: 608, y: 20, w: 192, h: 168 },
    clap: [704, 104],
    taken: ["1p", "3a", "7a", "8a", "10a", "12p", "15p", "17a", "20p", "22p", "27p", "29p"],
  },
];

export const room = (id: RoomId) => ROOMS.find((r) => r.id === id) ?? ROOMS[0];
export const LONGEST = Math.max(...ROOMS.map((r) => r.echo));

/** Somebody at the desk, per half day. */
export const ENGINEER = 120;
/** Ten per cent off the room when a day is taken whole. */
export const DAY_OFF = 0.1;
export const MOST = 6;

/** April 2027 starts on a Thursday. */
export const MONTH = { name: "April 2027", days: 30, lead: 3 };
const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const weekday = (day: number) => WEEKDAYS[(day - 1 + MONTH.lead) % 7];
export const HALVES = [
  { id: "a", name: "Morning", hours: "9 to 14" },
  { id: "p", name: "Afternoon", hours: "15 to 20" },
] as const;

export function price(r: Room, picked: string[], engineer: boolean) {
  const whole = picked.filter(
    (c) => c.endsWith("a") && picked.includes(c.replace("a", "p")),
  ).length;
  const hire = picked.length * r.half;
  const off = Math.round(whole * 2 * r.half * DAY_OFF);
  const desk = engineer ? picked.length * ENGINEER : 0;
  return { whole, hire, off, desk, sum: hire - off + desk };
}

export const KIT = [
  {
    name: "To play",
    items: [
      ["Concert grand, 2.7 m", "Built in 1928, tuned every Tuesday and before you come"],
      ["Upright with felt", "Soft enough to play while somebody sleeps next door"],
      ["Electric organ", "With its turning speaker, which weighs more than you"],
      ["Drum kit, 22 inch", "And four snares, from polite to not"],
      ["Two valve amplifiers", "One clean, one that never was"],
    ],
  },
  {
    name: "To listen with",
    items: [
      ["Ribbon microphones", "A pair. Dark and kind, for brass and for harsh rooms"],
      ["Large valve condensers", "Three. The ones people ask for by voice"],
      ["Small condensers", "A matched pair, always over the piano"],
      ["Moving coil", "Nine. You can hammer nails with them"],
      ["Desk, 32 channels", "All of them work. We checked this morning"],
    ],
  },
] as const;
