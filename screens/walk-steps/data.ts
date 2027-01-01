export type Day = { name: string; steps: number };

// Sample data: replace all of it with your own.
export const TODAY = "Tuesday";
export const STEPS = 7420;
/** The number of steps you chose for a day. */
export const GOAL = 10000;

/** The six days before today. */
export const BEFORE: Day[] = [
  { name: "Wednesday", steps: 6890 },
  { name: "Thursday", steps: 9310 },
  { name: "Friday", steps: 4120 },
  { name: "Saturday", steps: 13260 },
  { name: "Sunday", steps: 8050 },
  { name: "Monday", steps: 5740 },
];

/** Seconds already walked when the walk page is opened on its own. */
export const WALKED = 372;

/** The sample walk: how far and how many steps one second brings. Use your own sensor here. */
export const METRES_A_SECOND = 1.35;
export const STEPS_A_SECOND = 1.8;

/** Corners of the sample route on the map, and how long it takes to walk all of it. */
export const ROUTE: [number, number][] = [
  [96, 330],
  [96, 236],
  [176, 210],
  [176, 120],
  [250, 96],
  [304, 140],
  [294, 250],
  [229, 274],
  [229, 330],
];
export const ROUTE_SECONDS = 620;

/** 7420 becomes "7,420". */
export const count = (steps: number) => String(steps).replace(/\B(?=(\d{3})+$)/g, ",");

export function clock(seconds: number) {
  const rest = seconds % 60;
  return `${Math.floor(seconds / 60)}:${rest < 10 ? "0" : ""}${rest}`;
}
