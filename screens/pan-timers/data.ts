/** Everything here is sample data: put your own hob and food in its place. */

/** One turn of a ring is an hour. */
export const TURN = 60;

/** Where a ring sits on the glass and how big it is, as parts of the glass width. */
export const SPOTS = [
  { id: "back-left", x: 0.25, y: 0.24, size: 0.36 },
  { id: "back-right", x: 0.715, y: 0.27, size: 0.45 },
  { id: "front-left", x: 0.29, y: 0.71, size: 0.5 },
  { id: "front-right", x: 0.77, y: 0.75, size: 0.4 },
] as const;
export type Spot = (typeof SPOTS)[number]["id"];

export type Ring = {
  id: Spot;
  food: string;
  /** What it was set to, in minutes. 0 is an empty ring. */
  minutes: number;
  /** Seconds still to cook. */
  left: number;
  /** Seconds until it goes on. */
  wait: number;
  running: boolean;
};

const on = (id: Spot, food: string, minutes: number, left: number): Ring => ({
  id,
  food,
  minutes,
  left,
  wait: 0,
  running: true,
});
export const RINGS: Ring[] = [
  on("back-left", "Soft eggs", 6, 130),
  on("back-right", "White rice", 12, 465),
  on("front-left", "Potatoes", 20, 870),
  on("front-right", "Carrots", 8, 262),
];

export type Food = { name: string; minutes: number };
/** Usual times in boiling water, for pieces as most people cut them. */
export const FOODS: Food[] = [
  { name: "Fresh pasta", minutes: 3 },
  { name: "Broccoli", minutes: 4 },
  { name: "Green beans", minutes: 6 },
  { name: "Soft eggs", minutes: 6 },
  { name: "Sweet corn", minutes: 7 },
  { name: "Carrots", minutes: 8 },
  { name: "Dried pasta", minutes: 10 },
  { name: "Hard eggs", minutes: 10 },
  { name: "White rice", minutes: 12 },
  { name: "Red lentils", minutes: 15 },
  { name: "Potatoes", minutes: 20 },
  { name: "Brown rice", minutes: 30 },
];

/** Dinner, in minutes after midnight. */
export const DINNER = 19 * 60;

export const clock = (seconds: number) => {
  const all = Math.ceil(seconds);
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, "0")}`;
};
export const hour = (minutes: number) => {
  const day = (minutes + 1440) % 1440;
  return `${Math.floor(day / 60)}:${String(day % 60).padStart(2, "0")}`;
};

export const isDone = (ring: Ring) => ring.minutes > 0 && ring.left <= 0;

/** The one thing to know now: what is done, or what comes next. */
export function nextUp(rings: Ring[]): [string, string] {
  const done = rings.find(isDone);
  if (done) return [done.food, "ready now"];
  const [next] = rings
    .filter((ring) => ring.minutes > 0 && ring.running)
    .sort((a, b) => (a.wait || a.left) - (b.wait || b.left));
  if (!next) return ["Hob is quiet", "turn a ring to set it"];
  return next.wait > 0
    ? [next.food, `on in ${clock(next.wait)}`]
    : [next.food, `ready in ${clock(next.left)}`];
}

/** What is on the hob, longest first: that one has to start first. */
export const byStart = (rings: Ring[]) =>
  rings.filter((ring) => ring.minutes > 0).sort((a, b) => b.minutes - a.minutes);
