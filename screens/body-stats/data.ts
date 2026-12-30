export type Stage = "awake" | "rem" | "light" | "deep";

/** The night in order: which stage, and for how many minutes. */
const NIGHT: [Stage, number][] = [
  ["awake", 8],
  ["light", 34],
  ["deep", 40],
  ["light", 30],
  ["rem", 18],
  ["light", 44],
  ["deep", 30],
  ["light", 36],
  ["rem", 30],
  ["awake", 8],
  ["light", 40],
  ["deep", 12],
  ["light", 30],
  ["rem", 38],
  ["light", 32],
  ["rem", 14],
  ["light", 16],
];
/** Lights out, in minutes after midnight. */
export const BED = 23 * 60 + 12;
/** Beats a minute, every half hour from midnight until now. */
const BEATS = [
  60, 58, 57, 56, 54, 55, 53, 52, 53, 51, 53, 55, 57, 61, 72, 78, 74, 70, 68, 71, 69, 73, 70, 68,
  76, 82, 75, 71, 69, 72, 70, 68, 73, 79, 94, 118, 132, 121, 92, 80, 74, 70, 66,
];
export const RESTING = 58;
export const STEPS = { done: 6240, goal: 8000 };
export const DAY = "Wednesday";

export const STAGES: { id: Stage; name: string }[] = [
  { id: "awake", name: "Awake" },
  { id: "rem", name: "REM" },
  { id: "light", name: "Light" },
  { id: "deep", name: "Deep" },
];

let sum = 0;
export const BLOCKS = NIGHT.map(([stage, minutes]) => {
  const from = sum;
  sum += minutes;
  return { stage, from, minutes };
});
export const NIGHT_LENGTH = sum;
export const totalOf = (stage: Stage) =>
  BLOCKS.reduce((all, block) => (block.stage === stage ? all + block.minutes : all), 0);
export const ASLEEP = NIGHT_LENGTH - totalOf("awake");
export const stageAt = (minute: number): Stage =>
  BLOCKS.find((block) => minute < block.from + block.minutes)?.stage ?? "light";

/** The same beats every ten minutes, bent into a soft line. */
export const HEART = BEATS.slice(0, -1).flatMap((now, i) => {
  const next = BEATS[i + 1];
  const before = BEATS[i - 1] ?? now;
  const after = BEATS[i + 2] ?? next;
  return [0, 1 / 3, 2 / 3].map((t) => {
    const lift = (next - before) * t + (2 * before - 5 * now + 4 * next - after) * t * t;
    return now + 0.5 * (lift + (3 * now - before - 3 * next + after) * t * t * t);
  });
});
HEART.push(BEATS[BEATS.length - 1]);
/** Ten-minute steps in a whole day; the line stops at now. */
export const DAY_STEPS = 144;
export const HIGHEST = HEART.indexOf(Math.max(...HEART.filter((_, i) => i % 3 === 0)));
export const LOWEST = HEART.indexOf(Math.min(...HEART.filter((_, i) => i % 3 === 0)));
export const LATEST = HEART.length - 1;

const two = (value: number) => String(value).padStart(2, "0");
export const clock = (minutes: number) =>
  `${two(Math.floor((minutes % 1440) / 60))}:${two(minutes % 60)}`;
export const length = (minutes: number) =>
  minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h ${two(minutes % 60)}m`;
