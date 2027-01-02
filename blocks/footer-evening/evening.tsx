"use client";

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import s from "./footer-evening.module.css";
import { Town } from "./town";
import { CLOSES, clock, OPENS, START } from "./town-plan";

/** play: runs; ready: waits on its first frame; rest: no animation, the end picture. */
type Show = "play" | "ready" | "rest";

type Props = {
  className: string;
  style: CSSProperties;
  children: ReactNode;
  legal: ReactNode;
};

/** The footer itself: it holds the hour, and the sky, town and clock follow it. */
export function Evening({ className, style, children, legal }: Props) {
  const scene = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(START);
  const [show, setShow] = useState<Show>("play");
  const [touched, setTouched] = useState(false);

  // The show starts with the page. If the town is further down, it is kept for later and runs once.
  useEffect(() => {
    const town = scene.current;
    if (!town) return;
    let first = true;
    const watch = new IntersectionObserver(
      ([entry]) => {
        const seen = entry.intersectionRatio >= 0.35;
        if (seen) {
          setShow("play");
          watch.disconnect();
        } else setShow(!first && entry.isIntersecting ? "ready" : "rest");
        first = false;
      },
      { threshold: [0, 0.35] },
    );
    watch.observe(town);
    return () => watch.disconnect();
  }, []);

  return (
    <footer
      className={className}
      style={{ ...style, "--now": now } as CSSProperties}
      data-tram={show}
      data-lights={touched ? "rest" : show}
    >
      {children}
      <div ref={scene} className={s.scene}>
        <Town now={now} />
      </div>
      <div className={s.street}>
        <div className={s.hour}>
          <label htmlFor="evening-hour">Turn the hour</label>
          <output htmlFor="evening-hour">{clock(now)}</output>
          <input
            id="evening-hour"
            type="range"
            min={OPENS}
            max={CLOSES}
            step={15}
            value={now}
            aria-valuetext={clock(now)}
            onChange={(event) => {
              setTouched(true);
              setNow(Number(event.target.value));
            }}
          />
        </div>
        {legal}
      </div>
    </footer>
  );
}
