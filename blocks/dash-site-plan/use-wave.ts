import { useCallback, useEffect, useRef, useState } from "react";
import { distances, type Span, type Spans } from "./plan";

const LINK_DELAY = 70;
const SPEED = 13;

/**
 * Lets the drawn bars run after the planned ones. Jobs further down the chain
 * start later, so a push travels through the plan as a wave.
 */
export function useWave(spans: Spans, pushed: string | null) {
  const [drawn, setDrawn] = useState(spans);
  const now = useRef(spans);
  const goal = useRef(spans);
  const wait = useRef<Record<string, number>>({});
  const held = useRef<string | null>(null);
  const frame = useRef(0);

  const run = useCallback(() => {
    cancelAnimationFrame(frame.current);
    let last = performance.now();
    const step = (time: number) => {
      const pull = 1 - Math.exp((-SPEED * Math.min(50, time - last)) / 1000);
      last = time;
      let busy = false;
      const next = { ...now.current };
      for (const [id, to] of Object.entries(goal.current)) {
        const at = next[id];
        if (id === held.current || (at.start === to.start && at.end === to.end)) continue;
        busy = true;
        if (time < (wait.current[id] ?? 0)) continue;
        const start = at.start + (to.start - at.start) * pull;
        const end = at.end + (to.end - at.end) * pull;
        next[id] = Math.abs(start - to.start) + Math.abs(end - to.end) < 0.01 ? to : { start, end };
      }
      now.current = next;
      setDrawn(next);
      if (busy) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    const before = goal.current;
    goal.current = spans;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      now.current = spans;
      setDrawn(spans);
      return;
    }
    const far = distances(pushed);
    const time = performance.now();
    for (const id of Object.keys(spans)) {
      const still =
        now.current[id].start === before[id].start && now.current[id].end === before[id].end;
      if (still) wait.current[id] = time + (far[id] ?? 0) * LINK_DELAY;
    }
    run();
  }, [spans, pushed, run]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  /** Puts one bar straight under the finger. */
  const hold = (id: string, span: Span) => {
    held.current = id;
    now.current = { ...now.current, [id]: span };
    setDrawn(now.current);
  };
  /** Lets go of it: it settles on its planned weeks. */
  const release = () => {
    held.current = null;
    run();
  };
  return { drawn, hold, release };
}
