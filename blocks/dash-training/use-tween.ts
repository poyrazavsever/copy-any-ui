import { useEffect, useRef, useState } from "react";

/** Eases a list of numbers to new values. A change half-way carries on from where it is. */
export function useTween(goal: number[], ms: number) {
  const [now, setNow] = useState(goal);
  const live = useRef(goal);
  const key = goal.join();

  // biome-ignore lint/correctness/useExhaustiveDependencies: the key stands for the numbers
  useEffect(() => {
    const from = live.current;
    if (from.join() === key) return;
    const set = (v: number[]) => {
      live.current = v;
      setNow(v);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(goal);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / ms));
      const e = 1 - (1 - p) ** 3;
      set(p === 1 ? goal : goal.map((g, i) => (from[i] ?? 0) + (g - (from[i] ?? 0)) * e));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return now;
}
