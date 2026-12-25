import { useEffect, useRef, useState } from "react";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lets a row of numbers glide to new values instead of jumping. Can be redirected at any time. */
export function useGlide(goal: number[], pace = 9) {
  const [now, setNow] = useState(goal);
  const at = useRef(goal);
  const key = goal.map((n) => n.toFixed(4)).join();
  // biome-ignore lint/correctness/useExhaustiveDependencies: the key stands for the numbers
  useEffect(() => {
    if (calm()) {
      at.current = goal;
      setNow(goal);
      return;
    }
    let last = performance.now();
    let frame = requestAnimationFrame(function step(t) {
      const by = 1 - Math.exp((-pace * Math.min(50, t - last)) / 1000);
      last = t;
      let far = 0;
      at.current = goal.map((g, i) => {
        const from = at.current[i] ?? g;
        far = Math.max(far, Math.abs(g - from));
        return from + (g - from) * by;
      });
      if (far < 0.0008) at.current = goal;
      else frame = requestAnimationFrame(step);
      setNow(at.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, pace]);
  return now;
}
