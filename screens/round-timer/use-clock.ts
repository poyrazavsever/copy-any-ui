import { useEffect, useState } from "react";
import { type Clock, elapsed, fresh, pause, play, skip } from "./clock";
import { lengthOf, type Step } from "./plan";

type Options = { steps: Step[]; from: number; running: boolean; onEnd: (seconds: number) => void };

/** Runs the clock and renders once a second, exactly when the number changes. */
export function useClock({ steps, from, running: runs, onEnd }: Options) {
  const [clock, setClock] = useState<Clock>(() => fresh(from));
  const [at, setAt] = useState(from * 1000);
  const total = lengthOf(steps);
  const running = clock.since !== null;

  // biome-ignore lint/correctness/useExhaustiveDependencies: only the first time
  useEffect(() => {
    if (runs) setClock((now) => play(now, Date.now()));
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: onEnd is new on every render; `at` sets the next tick
  useEffect(() => {
    const now = elapsed(clock, Date.now(), total);
    if (now >= total * 1000) {
      // Not the cut time, but what was really done, in whole seconds.
      const spent = Math.round(total - clock.cut / 1000);
      setClock(fresh());
      setAt(0);
      onEnd(spent);
      return;
    }
    if (clock.since === null) return;
    const tick = setTimeout(
      () => setAt(elapsed(clock, Date.now(), total)),
      1000 - (now % 1000) + 2,
    );
    return () => clearTimeout(tick);
  }, [clock, at, total]);

  /** Every change also moves `at`, so the number is right in the same frame. */
  const change = (next: Clock) => {
    setClock(next);
    setAt(elapsed(next, Date.now(), total));
  };

  return {
    at,
    running,
    /** The exact place, for motion between two renders. Not for use while rendering. */
    read: () => elapsed(clock, Date.now(), total),
    play: () => change(play(clock, Date.now())),
    pause: () => change(pause(clock, Date.now(), total)),
    skip: (way: 1 | -1) => change(skip(clock, Date.now(), steps, way, total)),
    reset: () => change(fresh()),
    restart: () => change(play(fresh(), Date.now())),
  };
}

export type Running = ReturnType<typeof useClock>;
