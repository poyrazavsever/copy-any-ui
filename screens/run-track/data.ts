/** Replace with your own runs. `pace` holds the seconds each kilometre takes. */
export type Plan = {
  id: string;
  name: string;
  km: number;
  minutes: number;
  way: string;
  /** Corners of the route on a 340 by 220 map, start first. */
  route: [number, number][];
  /** Stands in for the GPS: what the sample runner does, kilometre by kilometre. */
  pace: number[];
};

export const PLANS: [Plan, Plan, Plan] = [
  {
    id: "easy",
    name: "Easy",
    km: 5,
    minutes: 32,
    way: "Round the lake, flat all the way",
    route: [
      [64, 196],
      [20, 128],
      [66, 36],
      [176, 20],
      [214, 66],
      [308, 54],
      [322, 138],
      [236, 198],
      [64, 196],
    ],
    pace: [391, 384, 382, 379, 371],
  },
  {
    id: "hills",
    name: "Hills",
    km: 6,
    minutes: 42,
    way: "Up to the water tower and back",
    route: [
      [24, 198],
      [128, 198],
      [298, 166],
      [66, 126],
      [272, 92],
      [110, 56],
      [214, 22],
      [320, 50],
    ],
    pace: [398, 444, 429, 412, 451, 380],
  },
  {
    id: "longer",
    name: "Longer",
    km: 9,
    minutes: 60,
    way: "Along the canal, back by the allotments",
    route: [
      [20, 176],
      [92, 112],
      [158, 112],
      [226, 24],
      [318, 24],
      [318, 92],
      [252, 92],
      [204, 168],
      [126, 168],
      [98, 200],
      [44, 200],
      [20, 176],
    ],
    pace: [406, 402, 400, 401, 398, 403, 400, 396, 388],
  },
];

export const WEATHER = "9° and dry";
export const LAST_RUN = "Last run Sunday, 6 km";

/** Where the sample opens when a page is shown on its own. */
export const ON_THE_WAY = 1415;
export const ALL_DONE = 1907;

/** One second of preview is ten seconds of running, so you see the ring turn. Use 1 in your app. */
export const PREVIEW_SPEED = 10;

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const TODAY = 1;

export const FEELINGS = [
  { id: "light", name: "Light", rest: 1 },
  { id: "right", name: "Just right", rest: 2 },
  { id: "hard", name: "Hard", rest: 3 },
] as const;
export type Feeling = (typeof FEELINGS)[number]["id"];

/** A hard run rests longer, and so does anything over eight kilometres. */
export function restUntil(feeling: Feeling, km: number) {
  const rest = FEELINGS.find((one) => one.id === feeling)?.rest ?? 2;
  return DAYS[(TODAY + rest + (km > 8 ? 1 : 0)) % 7];
}

const paceOf = (plan: Plan, index: number) => plan.pace[Math.min(index, plan.pace.length - 1)] ?? 0;

/** Everything on the run and after pages comes from this one sum. */
export function runAt(plan: Plan, seconds: number) {
  const splits: number[] = [];
  let left = seconds;
  while (left >= paceOf(plan, splits.length)) {
    const split = paceOf(plan, splits.length);
    splits.push(split);
    left -= split;
  }
  const now = paceOf(plan, splits.length);
  // Cut, not rounded: the screen never shows a kilometre before it is run.
  const metres = Math.floor((left / now) * 100 + 1e-6) * 10;
  const km = splits.length + metres / 1000;
  return {
    exact: splits.length + left / now,
    km,
    /** Finished kilometres, in seconds. */
    splits,
    /** The kilometre under your feet: its pace, and how far into it you are. */
    now,
    metres,
    /** From the uncut distance, so it agrees with the kilometres even on a short run. */
    average: seconds > 0 ? Math.round(seconds / (splits.length + left / now)) : 0,
  };
}

export const clock = (seconds: number) => {
  const two = (value: number) => String(value).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours > 0
    ? `${hours}:${two(minutes)}:${two(seconds % 60)}`
    : `${minutes}:${two(seconds % 60)}`;
};
