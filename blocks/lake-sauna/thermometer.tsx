"use client";

import { useEffect, useRef } from "react";
import { HOT } from "./data";
import s from "./lake-sauna.module.css";
import { useWater } from "./water";

const MARKS = [80, 60, 40, 20, 0];

/** A thermometer along the edge of the page. It reads 90 at the top and the lake at the water. */
export function Thermometer() {
  const { lake } = useWater();
  const column = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const shown = useRef(HOT);

  useEffect(() => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const water = document.getElementById("water");
    let frame = 0;
    const want = () => {
      const end = water ? water.offsetTop + water.offsetHeight / 2 - innerHeight / 2 : innerHeight;
      const gone = Math.min(1, Math.max(0, scrollY / Math.max(1, end)));
      return HOT + (lake - HOT) * gone;
    };
    const draw = () => {
      column.current?.style.setProperty("--level", String(shown.current / 100));
      if (number.current) number.current.textContent = String(Math.round(shown.current));
    };
    const fall = () => {
      const gap = want() - shown.current;
      const near = still || Math.abs(gap) < 0.05;
      shown.current += near ? gap : gap * 0.14;
      draw();
      frame = near ? 0 : requestAnimationFrame(fall);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(fall);
    };
    start();
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
    };
  }, [lake]);

  return (
    <div className={s.rail} aria-hidden="true">
      <div className={s.glass} ref={column}>
        {MARKS.map((m) => (
          <i key={m} style={{ bottom: `${m}%` }} />
        ))}
        <span className={s.mercury} />
        <span className={s.reading}>
          <span ref={number}>{HOT}</span>
          <b className={s.ring} />
        </span>
      </div>
    </div>
  );
}
