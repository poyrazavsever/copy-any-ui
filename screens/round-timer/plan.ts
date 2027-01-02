export type Plan = { work: number; rest: number; rounds: number; sets: number };
export type Kind = "ready" | "work" | "rest";
/** One stretch of the workout. `start` and `length` are whole seconds. */
export type Step = { kind: Kind; start: number; length: number; round: number; set: number };

/** Seconds to get in place, and the longer break between two sets. */
export const READY = 10;
export const SET_BREAK = 60;

export const LIMITS: Record<keyof Plan, { min: number; max: number; by: number }> = {
  work: { min: 10, max: 95, by: 5 },
  rest: { min: 5, max: 60, by: 5 },
  rounds: { min: 1, max: 12, by: 1 },
  sets: { min: 1, max: 6, by: 1 },
};

/** The whole workout in order. Nothing follows the last round: then you are done. */
export function stepsOf({ work, rest, rounds, sets }: Plan): Step[] {
  const steps: Step[] = [{ kind: "ready", start: 0, length: READY, round: 1, set: 1 }];
  let start = READY;
  const add = (kind: Kind, length: number, round: number, set: number) => {
    steps.push({ kind, start, length, round, set });
    start += length;
  };
  for (let set = 1; set <= sets; set++) {
    for (let round = 1; round <= rounds; round++) {
      add("work", work, round, set);
      if (round < rounds) add("rest", rest, round, set);
      else if (set < sets) add("rest", SET_BREAK, round, set);
    }
  }
  return steps;
}

export function lengthOf(steps: Step[]) {
  const last = steps[steps.length - 1];
  return last.start + last.length;
}

/** 750 becomes 12:30. */
export function clockText(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
