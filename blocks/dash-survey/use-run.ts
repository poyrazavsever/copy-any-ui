import { useEffect, useRef, useState } from "react";

const TIME = 750;

/** Numbers that run to their new value. A new value in mid-run starts from where they are. */
export function useRun(target: number[]) {
  const [now, setNow] = useState(target);
  const at = useRef(target);
  const key = target.join(" ");

  useEffect(() => {
    const goal = key.split(" ").map(Number);
    const from = at.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = calm ? 1 : Math.max(0, Math.min(1, (t - start) / TIME));
      const eased = 1 - (1 - p) ** 3.4;
      at.current = goal.map((g, i) =>
        p === 1 ? g : (from[i] ?? 0) + (g - (from[i] ?? 0)) * eased,
      );
      setNow(at.current);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    if (goal.some((g, i) => g !== from[i])) frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  // When a second group appears there is nothing to run from yet.
  return now.length === target.length ? now : target;
}
