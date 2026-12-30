/** Everything a developer replaces: the words for each level, the day so far and the walk. */
export const LEVELS = [
  { word: "Calm", feels: "Loose shoulders, slow breath" },
  { word: "Easy", feels: "Nothing is pulling at you" },
  { word: "Settled", feels: "A few things on, all in hand" },
  { word: "Steady", feels: "Busy, but at your own pace" },
  { word: "Busy", feels: "One eye on the clock" },
  { word: "Tense", feels: "Tight jaw, shoulders up" },
  { word: "Stretched", feels: "Too many things at once" },
  { word: "Strained", feels: "Hard to sit still or focus" },
  { word: "Frayed", feels: "Small things set you off" },
  { word: "Overloaded", feels: "It is all too much right now" },
];

/** The level on the dial when the app opens. */
export const START_LEVEL = 6;

/** Check-ins made before this one. */
export const EARLIER = [
  { time: "08:10", level: 3 },
  { time: "12:30", level: 5 },
];
export const NOW = "16:05";

export const WALK_SECONDS = 120;

export const wordFor = (level: number) => LEVELS[level - 1] ?? LEVELS[0];
export const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
