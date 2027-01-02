/** Times are minutes after midnight; a time below 0 is the evening before. */

/** What the evening page opens with: up at 7:00 after eight hours. */
export const PLAN = { up: 7 * 60, hours: 8 };
/** Minutes between lying down and sleeping. */
export const DRIFT = 15;
export const HOURS = { least: 6, most: 10 };
export const UP = { first: 4 * 60, last: 12 * 60, step: 5 };

/** Last night: asleep at 23:05, up at 7:00, awake twice. */
export const LAST_NIGHT = {
  asleep: -55,
  up: 7 * 60,
  wakes: [
    { at: 100, minutes: 12 },
    { at: 260, minutes: 18 },
  ],
};

export type Mood = "rested" | "soso" | "tired";
export const MOODS: { id: Mood; word: string }[] = [
  { id: "rested", word: "Rested" },
  { id: "soso", word: "So-so" },
  { id: "tired", word: "Tired" },
];

export type Habit = "coffee" | "screen" | "food";
export const HABITS: { id: Habit; word: string }[] = [
  { id: "coffee", word: "No coffee after 15:00" },
  { id: "screen", word: "No screen in bed" },
  { id: "food", word: "No food after 21:00" },
];

/** `had` lists what came before the night; `slept` is in minutes. */
export type Night = { slept: number; rested: boolean; had: Habit[] };

/** The 13 nights before last night, oldest first. */
export const EARLIER: Night[] = [
  { slept: 370, rested: false, had: ["coffee", "screen"] },
  { slept: 400, rested: false, had: ["screen", "food"] },
  { slept: 470, rested: true, had: ["food"] },
  { slept: 465, rested: true, had: [] },
  { slept: 395, rested: false, had: ["coffee"] },
  { slept: 440, rested: true, had: ["screen"] },
  { slept: 495, rested: true, had: [] },
  { slept: 340, rested: false, had: ["coffee", "screen", "food"] },
  { slept: 455, rested: true, had: ["coffee", "food"] },
  { slept: 415, rested: false, had: ["screen", "food"] },
  { slept: 480, rested: true, had: [] },
  { slept: 425, rested: false, had: [] },
  { slept: 380, rested: false, had: ["coffee", "screen"] },
];

/** The night cut at the wakes: when each stretch of sleep begins and ends. */
export function stretches({ asleep, up, wakes } = LAST_NIGHT) {
  const starts = [asleep, ...wakes.map((wake) => wake.at + wake.minutes)];
  const ends = [...wakes.map((wake) => wake.at), up];
  return starts.map((from, i) => ({ from, to: ends[i] }));
}

export const SLEPT = stretches().reduce((sum, { from, to }) => sum + to - from, 0);

/** All 14 nights, numbered from 1; last night is as good as the morning page says. */
export function nights(mood: Mood) {
  const all: Night[] = [...EARLIER, { slept: SLEPT, rested: mood === "rested", had: [] }];
  return all.map((night, i) => ({ ...night, id: i + 1 }));
}

/** 420 becomes "07:00" and -75 becomes "22:45". */
export function clock(minutes: number) {
  const day = (minutes + 1440) % 1440;
  const two = (value: number) => String(value).padStart(2, "0");
  return `${two(Math.floor(day / 60))}:${two(day % 60)}`;
}

/** 445 becomes "7 h 25". */
export function length(minutes: number) {
  const rest = minutes % 60;
  const hours = `${Math.floor(minutes / 60)} h`;
  return rest ? `${hours} ${String(rest).padStart(2, "0")}` : hours;
}
