"use client";

import { useEffect, useRef } from "react";

/** Runs a value to its target on a soft spring. Interruptible: a new target keeps the speed. */
export function useSpring(target: number, draw: (value: number) => void) {
  const body = useRef({ value: target, speed: 0 });
  const paint = useRef(draw);
  paint.current = draw;

  useEffect(() => {
    const b = body.current;
    if (b.value === target && b.speed === 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      b.value = target;
      b.speed = 0;
      paint.current(target);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      let left = Math.min(0.05, (now - last) / 1000);
      last = now;
      while (left > 0) {
        const dt = Math.min(left, 0.008);
        b.speed += (-80 * (b.value - target) - 9 * b.speed) * dt;
        b.value += b.speed * dt;
        left -= dt;
      }
      if (Math.abs(b.value - target) < 0.002 && Math.abs(b.speed) < 0.02) {
        b.value = target;
        b.speed = 0;
      } else frame = requestAnimationFrame(step);
      paint.current(b.value);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);
}
