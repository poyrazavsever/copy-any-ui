"use client";

import { useEffect, useRef, useState } from "react";
import { HONEYS } from "./data";
import s from "./honey-farm.module.css";
import { Jar } from "./jar";
import { useShelf } from "./shelf";

export function Hero() {
  const { month, honey, setMonth } = useShelf();
  const [pour, setPour] = useState({ now: month, before: month, turn: 0 });
  const touched = useRef(false);

  // Any change of month, from here or from further down the page, starts a pour.
  if (pour.now !== month) setPour({ now: month, before: pour.now, turn: pour.turn + 1 });

  // Once, by itself: June gives way to July, so the slider explains itself.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wait = setTimeout(() => {
      if (!touched.current && scrollY < 200) setMonth(2);
    }, 1400);
    return () => clearTimeout(wait);
  }, [setMonth]);

  return (
    <section className={s.hero}>
      <h1>
        One summer
        <br />
        in a jar
      </h1>
      <div className={s.scene}>
        <Jar now={honey} before={HONEYS[pour.before]} turn={pour.turn} />
      </div>
      <div className={s.taste}>
        <p className={s.about} aria-live="polite">
          <b>{honey.name}</b>
          {honey.flowers}. {honey.taste}
        </p>
        <div className={s.months}>
          <input
            type="range"
            min={0}
            max={HONEYS.length - 1}
            value={month}
            aria-label="Month the honey was taken off"
            aria-valuetext={`${honey.month}, ${honey.name}`}
            onChange={(e) => {
              touched.current = true;
              setMonth(Number(e.target.value));
            }}
          />
          <div aria-hidden="true">
            {HONEYS.map((h, i) => (
              <span key={h.id} data-on={i === month}>
                {h.month.slice(0, 3)}
              </span>
            ))}
          </div>
        </div>
        <a className={s.button} href="#box">
          Fill a box
        </a>
      </div>
    </section>
  );
}
