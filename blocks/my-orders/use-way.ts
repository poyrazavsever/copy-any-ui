import { useEffect, useRef, useState } from "react";

const last = 4;
/** The road: how far it sways from its middle, for a place from 0 to 4. */
export const sway = (t: number) => Math.sin(t * 1.9 + 0.5) * 16;

/** Moves the parcel along the road, stop by stop, and says which stop's note is open. */
export function useWay(start: number) {
  const parcel = useRef<HTMLDivElement>(null);
  const place = useRef(start);
  const run = useRef(0);
  const [stop, setStop] = useState(start);
  const [playing, setPlaying] = useState(false);

  const put = (t: number) => {
    place.current = t;
    const el = parcel.current;
    el?.style.setProperty("--t", String(t / last));
    el?.style.setProperty("--y", `${sway(t)}px`);
    el?.style.setProperty("--lean", `${Math.cos(t * 1.9 + 0.5) * 5}deg`);
  };

  const hop = (to: number, time: number, mine: number) =>
    new Promise<boolean>((done) => {
      const from = place.current;
      const begin = performance.now();
      const step = (now: number) => {
        if (run.current !== mine) return done(false);
        const t = Math.min(1, Math.max(0, (now - begin) / time));
        put(from + (to - from) * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2));
        if (t < 1) requestAnimationFrame(step);
        else done(true);
      };
      requestAnimationFrame(step);
    });

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /** Goes to one stop and opens every note it passes. */
  const go = async (to: number) => {
    const mine = ++run.current;
    setPlaying(false);
    if (calm()) {
      put(to);
      setStop(to);
      return;
    }
    while (Math.abs(place.current - to) > 0.001) {
      const up = to > place.current;
      const next = up ? Math.floor(place.current + 1.001) : Math.ceil(place.current - 1.001);
      if (!(await hop(next, 420, mine))) return;
      setStop(next);
    }
  };

  /** From the workshop to where it is now, with time to read each note. */
  const play = async (to: number) => {
    if (calm()) return go(to);
    const mine = ++run.current;
    setPlaying(true);
    if (place.current > 0 && !(await hop(0, 700, mine))) return;
    setStop(0);
    for (let i = 1; i <= to; i++) {
      await new Promise((r) => setTimeout(r, 1300));
      if (run.current !== mine || !(await hop(i, 900, mine))) return;
      setStop(i);
    }
    setPlaying(false);
  };

  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );

  return { parcel, stop, playing, go, play };
}
