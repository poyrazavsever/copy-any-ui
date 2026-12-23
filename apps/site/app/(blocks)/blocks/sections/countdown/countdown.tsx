"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import s from "./countdown.module.css";
import { createSheets, type Sheets } from "./sheets";

const units = ["days", "hours", "minutes", "seconds"] as const;
const blank = ["00", "00", "00", "00"];

/** Demo date: the first Friday at 20:00 that is at least three days away. */
function nextDoors(now: Date) {
  const d = new Date(now);
  d.setHours(20, 0, 0, 0);
  while (d.getDay() !== 5 || d.getTime() - now.getTime() < 3 * 864e5) d.setDate(d.getDate() + 1);
  return d.getTime();
}

function split(ms: number) {
  const t = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(t / 86400), Math.floor(t / 3600) % 24, Math.floor(t / 60) % 60, t % 60].map(
    (n) => String(n).padStart(2, "0"),
  );
}

export function Countdown() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const cells = useRef<(HTMLDivElement | null)[]>([]);
  const sheets = useRef<Sheets | null>(null);
  const shown = useRef(blank);
  const [left, setLeft] = useState(blank);

  useEffect(() => {
    if (canvas.current) sheets.current = createSheets(canvas.current);
    const doors = nextDoors(new Date());
    let id: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const ms = doors - Date.now();
      setLeft(split(ms));
      if (ms > 0) id = setTimeout(tick, (ms % 1000) + 4);
    };
    // The page is served with 00; then all four sheets come off, one after the other.
    id = setTimeout(tick, 300);
    return () => {
      clearTimeout(id);
      sheets.current?.stop();
      sheets.current = null;
    };
  }, []);

  // Before the new figure is painted, a paper copy of the old one is laid over it and torn off.
  useLayoutEffect(() => {
    let order = 0;
    left.forEach((value, i) => {
      const cell = cells.current[i];
      const old = shown.current[i];
      if (cell && old !== value) sheets.current?.tear(cell, old, order++ * 0.07);
    });
    shown.current = left;
  }, [left]);

  return (
    <>
      <div className={s.clock} role="timer" aria-labelledby="countdown-title countdown-left">
        <span id="countdown-left" className={s.srOnly}>
          {`${Number(left[0])} days, ${Number(left[1])} hours, ${Number(left[2])} minutes`}
        </span>
        {units.map((unit, i) => (
          <div
            key={unit}
            className={s.cell}
            aria-hidden="true"
            ref={(el) => {
              cells.current[i] = el;
            }}
          >
            <span className={s.figure} data-figure>
              {left[i]}
            </span>
            <span className={s.unit} data-unit>
              {unit}
            </span>
          </div>
        ))}
      </div>
      <div className={s.layer} aria-hidden="true">
        <canvas ref={canvas} className={s.sheets} />
      </div>
    </>
  );
}
