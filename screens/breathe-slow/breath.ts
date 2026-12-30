/** One breath in seconds: in, hold, out. */
const IN = 4;
const HOLD = 4;
const OUT = 6;
const BREATH = IN + HOLD + OUT;
/** The flower closes and moves to the middle in this time, before the first breath. */
export const LEAD = 2;

/** Only whole breaths fit, so nobody is cut off half-way: two minutes hold eight. */
export const breathsIn = (minutes: number) => Math.floor((minutes * 60) / BREATH);
export const lengthOf = (minutes: number) => breathsIn(minutes) * BREATH;

/** What to do in this second, and how many seconds of it have been counted. */
export function momentAt(second: number) {
  if (second < 0) return { word: "Ready", count: 0, breath: 1 };
  const into = second % BREATH;
  const breath = Math.floor(second / BREATH) + 1;
  if (into < IN) return { word: "In", count: into + 1, breath };
  if (into < IN + HOLD) return { word: "Hold", count: into - IN + 1, breath };
  return { word: "Out", count: into - IN - HOLD + 1, breath };
}

/** How open the flower is, from 0 to 1. With `still` it changes once a second and rests between. */
export function openAt(time: number, still: boolean) {
  "worklet";
  if (time < 0) return 0;
  const into = (still ? Math.floor(time) + 1 : time) % BREATH;
  const soft = (part: number) => (1 - Math.cos(Math.PI * part)) / 2;
  if (into < IN) return soft(into / IN);
  if (into <= IN + HOLD) return 1;
  return soft((BREATH - into) / OUT);
}

const ONES =
  "no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );

/** Numbers up to 29 as words, for the last sentence. */
export const inWords = (n: number) =>
  n < 20 ? ONES[n] : n === 20 ? "twenty" : `twenty-${ONES[n - 20]}`;
