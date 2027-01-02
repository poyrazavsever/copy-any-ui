import type { Step } from "./plan";

/**
 * Keeps time by looking at the real clock, not by counting ticks: a slow phone, a pause or
 * a minute in another app can't make it wrong. Everything here is in milliseconds.
 */
export type Clock = {
  /** How far the workout was when it last started, stopped or jumped. */
  base: number;
  /** The moment it started running from `base`, or null while paused. */
  since: number | null;
  /** Time jumped over by skipping, so the week shows what you really did. */
  cut: number;
};

/** This far into a step, "back" starts it again; earlier it goes to the one before. */
const AGAIN_AFTER = 3000;

export const fresh = (seconds = 0): Clock => ({ base: seconds * 1000, since: null, cut: 0 });

export function elapsed(clock: Clock, now: number, total: number) {
  const ran = clock.since === null ? 0 : Math.max(0, now - clock.since);
  return Math.min(total * 1000, clock.base + ran);
}

export function indexAt(steps: Step[], ms: number) {
  const index = steps.findIndex((step) => ms < (step.start + step.length) * 1000);
  return index < 0 ? steps.length - 1 : index;
}

export function play(clock: Clock, now: number): Clock {
  return clock.since === null ? { ...clock, since: now } : clock;
}

export function pause(clock: Clock, now: number, total: number): Clock {
  return { ...clock, base: elapsed(clock, now, total), since: null };
}

/** Jumps to the next step (1) or back (-1). It keeps running, or stays paused. */
export function skip(clock: Clock, now: number, steps: Step[], way: 1 | -1, total: number): Clock {
  const at = elapsed(clock, now, total);
  const index = indexAt(steps, at);
  const step = steps[index];
  let to = (step.start + step.length) * 1000;
  if (way < 0) {
    const into = at - step.start * 1000;
    to = (into > AGAIN_AFTER ? step : steps[Math.max(0, index - 1)]).start * 1000;
  }
  return { base: to, since: clock.since === null ? null : now, cut: clock.cut + to - at };
}
