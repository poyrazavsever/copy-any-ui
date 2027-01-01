"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import { type Call, firstCalls, minuteOf, sampleCall, WINDOW } from "./data";

const LAST = firstCalls[firstCalls.length - 1];
/** Calls after this one came in while you were looking. */
export const FIRST_NEW = LAST.id + 1;

/**
 * Calls as they arrive. This is the place to connect your own log: replace the
 * timer by your socket or event source and hand every new call to `add`.
 */
export function useStream(box: RefObject<HTMLElement | null>, dead: string | null) {
  const [calls, setCalls] = useState<Call[]>(firstCalls);
  const [running, setRunning] = useState(true);
  const [near, setNear] = useState(true);
  const deadKey = useRef(dead);
  deadKey.current = dead;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setRunning(false);
    const seen = new IntersectionObserver(([e]) => setNear(e.isIntersecting));
    if (box.current) seen.observe(box.current);
    return () => seen.disconnect();
  }, [box]);

  useEffect(() => {
    if (!running || !near) return;
    const add = () => {
      if (document.hidden) return;
      const stopped = deadKey.current;
      setCalls((all) => {
        const last = all[all.length - 1];
        const next = sampleCall(last.id + 1, last.t + 4 + ((last.id * 7) % 9), stopped);
        const oldest = minuteOf(next) - WINDOW + 1;
        return [...all.filter((c) => minuteOf(c) >= oldest), next];
      });
    };
    const timer = setInterval(add, 1100);
    return () => clearInterval(timer);
  }, [running, near]);

  return { calls, running, setRunning };
}
