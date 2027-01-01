import { useEffect, useRef, useState } from "react";

/** A number that counts to its new value in most of a second. */
export function useTween(target: number) {
  const [value, setValue] = useState(target);
  const now = useRef(target);

  useEffect(() => {
    const from = now.current;
    if (from === target) return;
    const set = (v: number) => {
      now.current = v;
      setValue(v);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      set(target);
      return;
    }
    let frame = 0;
    const begin = performance.now();
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - begin) / 850));
      set(Math.round(from + (target - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return value;
}
