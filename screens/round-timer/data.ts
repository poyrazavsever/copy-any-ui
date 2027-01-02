import { lengthOf, type Plan, type Step, stepsOf } from "./plan";

/** Sample data: put your own here. */
export const PLAN: Plan = { work: 40, rest: 20, rounds: 6, sets: 2 };

/** Where the timer page opens: in the third round, 27 seconds to go. */
export const OPENS_AT = 143;

/** One move per round, in this order, as many as there can be rounds. */
export const MOVES = [
  "Squats",
  "Push-ups",
  "Lunges",
  "Plank",
  "Star jumps",
  "Sit-ups",
  "High knees",
  "Side plank",
  "Burpees",
  "Bridge",
  "Wall sit",
  "Dips",
];

export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const TODAY = 4;

/** A finished workout: the day, what was set, and the seconds it really took. */
export type Workout = { day: number; plan: Plan; seconds: number };

export const workout = (day: number, plan: Plan): Workout => ({
  day,
  plan,
  seconds: lengthOf(stepsOf(plan)),
});

/** This week before today's workout. */
export const WEEK: Workout[] = [
  workout(0, { work: 30, rest: 15, rounds: 8, sets: 2 }),
  workout(2, { work: 45, rest: 15, rounds: 5, sets: 3 }),
];

export const moveOf = (step: Step) => MOVES[(step.round - 1) % MOVES.length];
