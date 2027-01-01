import { useEffect, useRef, useState } from "react";

/** Numbers that run after their targets. A new target in mid-run only bends the way. */
export function useGlide(targets: number[]) {
  const [now, setNow] = useState(targets);
  const at = useRef(targets);
  const speed = useRef(targets.map(() => 0));
  const key = targets.join(" ");

  useEffect(() => {
    const goal = key.split(" ").map(Number);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at.current = goal;
      setNow(goal);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (t: number) => {
      let left = Math.min(0.064, Math.max(0, (t - last) / 1000));
      last = t;
      // A soft spring in small steps, so that it stays calm when frames are slow.
      while (left > 0) {
        const dt = Math.min(0.008, left);
        left -= dt;
        at.current = at.current.map((v, i) => {
          speed.current[i] += ((goal[i] - v) * 90 - speed.current[i] * 15.5) * dt;
          return v + speed.current[i] * dt;
        });
      }
      const still = at.current.every(
        (v, i) => Math.abs(goal[i] - v) < 0.02 && Math.abs(speed.current[i]) < 0.1,
      );
      if (still) {
        at.current = goal;
        speed.current = goal.map(() => 0);
      } else frame = requestAnimationFrame(step);
      setNow(at.current);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return now;
}
