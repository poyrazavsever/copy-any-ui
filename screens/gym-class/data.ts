import type { ImageSource } from "expo-image";

/** Everything here is sample data: put your own classes, people and hours in its place. */
type Step = { minutes: number; what: string };
export type Kind = {
  name: string;
  teacher: string;
  about: string;
  picture: ImageSource;
  steps: Step[];
  bring: string;
};

export const KINDS = {
  kettle: {
    name: "Kettlebells",
    teacher: "Tove Lindahl",
    about: "Nine years with kettlebells. Shows first, talks later.",
    picture: require("./pictures/kettlebell.webp"),
    steps: [
      { minutes: 8, what: "Hips and shoulders, no weight" },
      { minutes: 12, what: "Deadlift, then a slow swing" },
      { minutes: 18, what: "Swings in pairs, 30 seconds each" },
      { minutes: 7, what: "Stretch on the mat" },
    ],
    bring: "Flat shoes, a towel and water. The bells are here, 8 to 24 kilos.",
  },
  heavy: {
    name: "Heavy hands",
    teacher: "Bram Oduya",
    about: "Used to lift for a living. Will ask you to go lighter.",
    picture: require("./pictures/dumbbells.webp"),
    steps: [
      { minutes: 10, what: "Rowing and light rows" },
      { minutes: 20, what: "Press, row, squat, five each" },
      { minutes: 14, what: "One last long set of carries" },
      { minutes: 6, what: "Put the weights back, stretch" },
    ],
    bring: "Shoes with a firm sole and water. Gloves if you like them.",
  },
  floor: {
    name: "Floor work",
    teacher: "Selma Brandt",
    about: "Dancer first, teacher second. Knows every back in the room.",
    picture: require("./pictures/mat.webp"),
    steps: [
      { minutes: 6, what: "Lie down and breathe" },
      { minutes: 16, what: "Bridges, planks, side lines" },
      { minutes: 12, what: "Slow legs, one at a time" },
      { minutes: 6, what: "Rest under a blanket" },
    ],
    bring: "Socks and a warm layer for the end. Mats are on the shelf.",
  },
  early: {
    name: "Early light",
    teacher: "Tove Lindahl",
    about: "Opens the gym herself and keeps the music low.",
    picture: require("./pictures/morning.webp"),
    steps: [
      { minutes: 7, what: "Wake up the joints" },
      { minutes: 15, what: "Carry, squat and hold" },
      { minutes: 8, what: "Stretch by the window" },
    ],
    bring: "Just water. Showers are warm from half past six.",
  },
} satisfies Record<string, Kind>;

export type Session = {
  id: string;
  day: number;
  /** Minutes after midnight. */
  at: number;
  kind: keyof typeof KINDS;
  /** Places other people have. */
  taken: number[];
  waiting?: number;
};

export const DAYS = [
  { name: "Wednesday", date: 13 },
  { name: "Thursday", date: 14 },
  { name: "Friday", date: 15 },
  { name: "Saturday", date: 16 },
  { name: "Sunday", date: 17 },
  { name: "Monday", date: 18 },
  { name: "Tuesday", date: 19 },
];

/** Four across, three deep. */
export const PLACES = 12;
const ALL = Array.from({ length: PLACES }, (_, index) => index + 1);
/** It is ten past nine on Wednesday in the sample. */
const NOW = 9 * 60 + 10;
const LATEST = 120;

const h = (hour: number, minute = 0) => hour * 60 + minute;
export const SESSIONS: Session[] = [
  { id: "w1", day: 0, at: h(10, 30), kind: "floor", taken: [1, 2, 5, 9] },
  { id: "w2", day: 0, at: h(12, 15), kind: "heavy", taken: [2, 3, 4, 6, 8, 9, 11] },
  { id: "w3", day: 0, at: h(18, 30), kind: "kettle", taken: [1, 2, 3, 5, 7, 8, 10, 11] },
  { id: "w4", day: 0, at: h(20), kind: "floor", taken: ALL, waiting: 2 },
  { id: "t1", day: 1, at: h(7), kind: "early", taken: [1, 2, 4, 6, 7] },
  { id: "t2", day: 1, at: h(12, 15), kind: "kettle", taken: [3, 4, 9] },
  { id: "t3", day: 1, at: h(19), kind: "heavy", taken: ALL, waiting: 4 },
  { id: "f1", day: 2, at: h(7), kind: "early", taken: [2, 3, 5, 6, 8, 10, 12] },
  { id: "f2", day: 2, at: h(17, 30), kind: "floor", taken: [1, 4, 6, 7, 11] },
  { id: "s1", day: 3, at: h(9, 30), kind: "kettle", taken: [1, 2, 3, 4, 5, 6, 8, 9, 10, 12] },
  { id: "s2", day: 3, at: h(11), kind: "heavy", taken: [2, 6, 7, 10] },
  { id: "u1", day: 4, at: h(10), kind: "floor", taken: [1, 2, 3, 6, 9, 12] },
  { id: "m1", day: 5, at: h(7), kind: "early", taken: [4, 5] },
  { id: "m2", day: 5, at: h(18, 30), kind: "kettle", taken: [2, 3, 7] },
  { id: "m3", day: 5, at: h(20), kind: "floor", taken: [1, 8] },
  { id: "d1", day: 6, at: h(12, 15), kind: "heavy", taken: [6] },
  { id: "d2", day: 6, at: h(18), kind: "floor", taken: [1, 3, 4] },
];

/** What you hold: a place number, or 0 while you wait for one. */
export type Mine = Record<string, number>;
export const MINE: Mine = { w3: 6 };
/** The class and place shown when a page is opened on its own. */
export const OPEN = { id: "w2", place: 7 };

export const clock = (at: number) =>
  `${String(Math.floor(at / 60)).padStart(2, "0")}:${String(at % 60).padStart(2, "0")}`;
export const long = (kind: Kind) => kind.steps.reduce((sum, step) => sum + step.minutes, 0);
export const used = (session: Session, mine: Mine) =>
  session.taken.length + (mine[session.id] ? 1 : 0);
export const canCancel = ({ day, at }: Session) => day * 1440 + at - NOW >= LATEST;
export const cancelBy = ({ at }: Session) => clock(at - LATEST);

const ROWS = ["Front row", "Middle row", "Back row"];
const SIDES = ["by the window", "centre left", "centre right", "by the door"];
export const whereIs = (place: number) =>
  `${ROWS[Math.floor((place - 1) / 4)]}, ${SIDES[(place - 1) % 4]}`;
