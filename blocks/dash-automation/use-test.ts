import { useCallback, useEffect, useRef, useState } from "react";

/** Where the light is: on the line to `way[at]`, a share of it done. Blocks before are ticked. */
export type Walk = { way: string[]; at: number; share: number; over: boolean };

/** Time on a line and on a block. The long way round the fork takes a little more. */
const LINE = 560;
const BLOCK = 380;

export function useTest(onDone: () => void) {
  const [walk, setWalk] = useState<Walk | null>(null);
  const frame = useRef(0);
  const done = useRef(onDone);
  done.current = onDone;

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    setWalk(null);
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const start = (way: string[]) => {
    cancelAnimationFrame(frame.current);
    if (!way.length || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setWalk(way.length ? { way, at: way.length, share: 0, over: true } : null);
      done.current();
      return;
    }
    let at = 1;
    let time = -BLOCK;
    let last = performance.now();
    setWalk({ way, at, share: 0, over: false });
    const step = (now: number) => {
      // A hidden tab stops the frames; the light goes on where it was.
      time += Math.min(50, Math.max(0, now - last));
      last = now;
      const turn = way[at - 1] === "fork" ? LINE * 1.7 : LINE;
      const p = Math.max(0, Math.min(1, time / turn));
      const share = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
      if (time >= turn) {
        at += 1;
        time = -BLOCK;
        if (at >= way.length) {
          setWalk({ way, at, share: 0, over: true });
          done.current();
          return;
        }
        setWalk({ way, at, share: 0, over: false });
      } else if (time >= 0) setWalk({ way, at, share, over: false });
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };

  return { walk, start, stop };
}
