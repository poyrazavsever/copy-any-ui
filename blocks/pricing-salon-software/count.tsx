"use client";

import { useEffect, useRef, useState } from "react";
import { pounds } from "./sums";

const LENGTH = 620;

/** A price that counts to its new value. A change half-way starts from the number on screen. */
export function Count({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const now = useRef(value);

  useEffect(() => {
    const from = now.current;
    if (from === value) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let start = 0;
    const step = (t: number) => {
      start ||= t;
      const p = still ? 1 : Math.min(1, (t - start) / LENGTH);
      now.current = p === 1 ? value : Math.round(from + (value - from) * (1 - (1 - p) ** 3));
      setShown(now.current);
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <>{pounds(shown)}</>;
}
