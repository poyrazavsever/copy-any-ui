import type { Paint } from "./blocks";

/* The day as steps. One hour is two units wide; the higher the block, the louder the house. */

export type Step = {
  from: number;
  to: number;
  title: string;
  text: string;
  blocks: { h: number; paint: Paint; arch?: boolean }[];
};

const at = (h: number, m = 0) => h * 60 + m;

export const OPEN = at(7, 30);
export const CLOSE = at(17);

export const steps: Step[] = [
  {
    from: OPEN,
    to: at(9),
    title: "Coming in",
    text: "Coats on pegs, breakfast until half past eight. Some of us need a lap first.",
    blocks: [{ h: 1, paint: "yellow" }],
  },
  {
    from: at(9),
    to: at(9, 30),
    title: "Circle",
    text: "Who is here, who is missing, and what the weather is doing.",
    blocks: [
      { h: 0.5, paint: "maple" },
      { h: 1, paint: "red" },
    ],
  },
  {
    from: at(9, 30),
    to: at(11, 30),
    title: "Outside",
    text: "In every weather. Rain is what the sand pit was waiting for.",
    blocks: [
      { h: 2, paint: "green", arch: true },
      { h: 1, paint: "blue" },
    ],
  },
  {
    from: at(11, 30),
    to: at(12, 30),
    title: "Lunch",
    text: "Two children lay the tables. Soup, bread, and something from the garden.",
    blocks: [
      { h: 1, paint: "maple" },
      { h: 1, paint: "yellow" },
    ],
  },
  {
    from: at(12, 30),
    to: at(14),
    title: "Rest",
    text: "The small ones sleep. The big ones read, draw, or lie down and think.",
    blocks: [{ h: 0.5, paint: "blue" }],
  },
  {
    from: at(14),
    to: at(15),
    title: "Workshop",
    text: "Real hammers, real clay, short nails. Six children at a time.",
    blocks: [
      { h: 0.5, paint: "maple" },
      { h: 1, paint: "red" },
    ],
  },
  {
    from: at(15),
    to: at(16, 30),
    title: "Free play",
    text: "Nobody plans this part. It is usually the best one.",
    blocks: [
      { h: 2, paint: "maple", arch: true },
      { h: 0.5, paint: "green" },
    ],
  },
  {
    from: at(16, 30),
    to: CLOSE,
    title: "Home time",
    text: "Everything goes back in the box. Then you hear about it all the way home.",
    blocks: [{ h: 1, paint: "yellow" }],
  },
];

export const BALL = 0.4;
export const LONG = (CLOSE - OPEN) / 30;
export const xAt = (minute: number) => (minute - OPEN) / 30;
export const heightOf = (step: Step) => step.blocks.reduce((n, b) => n + b.h, 0);
export const stepAt = (minute: number) =>
  steps.find((s) => minute < s.to) ?? steps[steps.length - 1];
export const clock = (minute: number) =>
  `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, "0")}`;
