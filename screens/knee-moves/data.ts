/**
 * Everything here is sample data. Which exercises, how far, how long and how often
 * must come from the person's own physio, never from the app.
 */
export type Pose = "lying" | "raise" | "sitting" | "standing";
export type Move = {
  id: string;
  name: string;
  pose: Pose;
  /** Bend of the knee in degrees at the start and at the end. */
  from: number;
  to: number;
  go: string;
  hold: string;
  back: string;
  /** Seconds to get there (and back), and to stay. */
  slow: number;
  stay: number;
  times: number;
};

/** A breath between two goes, in seconds. */
export const REST = 2;
export const PHYSIO = "Ruben";
export const DAY = 24;
export const MOVES: Move[] = [
  {
    id: "slide",
    name: "Heel slide",
    pose: "lying",
    from: 4,
    to: 85,
    go: "Slide your heel in",
    hold: "Hold it there",
    back: "Slide back out",
    slow: 4,
    stay: 5,
    times: 10,
  },
  {
    id: "raise",
    name: "Leg raise",
    pose: "raise",
    from: 0,
    to: 0,
    go: "Lift, knee straight",
    hold: "Hold it up",
    back: "Lower it slowly",
    slow: 3,
    stay: 5,
    times: 10,
  },
  {
    id: "kick",
    name: "Sitting stretch",
    pose: "sitting",
    from: 88,
    to: 8,
    go: "Straighten the knee",
    hold: "Hold, toes up",
    back: "Let it down slowly",
    slow: 4,
    stay: 5,
    times: 10,
  },
  {
    id: "curl",
    name: "Standing curl",
    pose: "standing",
    from: 0,
    to: 75,
    go: "Heel up behind you",
    hold: "Hold, knees together",
    back: "Lower your foot",
    slow: 3,
    stay: 3,
    times: 12,
  },
];

export const DONE = ["slide"];
/** Where the exercise page stands when it is opened on its own. */
export const OPEN = { id: "kick", at: 2 * 15 + 4 + 2 };
export const FEEL = 4;
/** From here on the app says: not today. Agree this number with a professional. */
export const TOO_MUCH = 7;

export type Week = { name: string; bend: number };
/** Measured by the physio, in degrees. */
export const WEEKS: Week[] = [
  { name: "Week 1", bend: 48 },
  { name: "Week 2", bend: 63 },
  { name: "Week 3", bend: 78 },
  { name: "Week 4", bend: 88 },
];
export const GOAL = 110;
export const NOTES = ["Stairs are easier when I go up first with the good leg. Is that right?"];

export const once = (move: Move) => move.slow * 2 + move.stay + REST;
export const minutes = (moves: Move[]) =>
  Math.round(moves.reduce((sum, move) => sum + once(move) * move.times, 0) / 60);

export type Phase = "go" | "hold" | "back" | "rest";
/** Where you are in an exercise after this many seconds. */
export function stepAt(move: Move, at: number) {
  const number = Math.floor(at / once(move));
  let into = at - number * once(move);
  const phases: [Phase, number][] = [
    ["go", move.slow],
    ["hold", move.stay],
    ["back", move.slow],
    ["rest", REST],
  ];
  for (const [phase, long] of phases) {
    if (into < long) return { number, phase, left: long - into };
    into -= long;
  }
  return { number, phase: "rest" as Phase, left: 0 };
}

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
export const word = (count: number) => WORDS[count] ?? String(count);
