"use client";

import { useEffect, useRef, useState } from "react";
import { useShop } from "./bag";
import s from "./headphone-launch.module.css";
import { type Finish, finishes, heard, ONE } from "./shop";
import { wavePath } from "./wave";

const step = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
// The ground passes quickly through the half-dark middle, where neither ink nor butter reads well.
const night = (p: number) => step(0.3, 0.7, p);

export function Hero() {
  const { finish, setFinish, add, root } = useShop();
  const [value, setValue] = useState(0);
  const line = useRef<SVGPathElement>(null);
  const shown = useRef(0);
  const phase = useRef(0);

  // The line and the ground follow the slider with a little weight, and rest when they arrive.
  useEffect(() => {
    const goal = value / 100;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = 0;
    const paint = () => {
      const p = shown.current;
      line.current?.setAttribute("d", wavePath(p, phase.current));
      const el = root.current;
      if (!el) return;
      const n = night(p);
      el.style.setProperty("--night", `${(n * 100).toFixed(2)}%`);
      el.style.setProperty("--dusk", `${(n * (1 - n) * 320).toFixed(2)}%`);
      el.dataset.night = n > 0.56 ? "on" : "off";
    };
    if (still) {
      shown.current = goal;
      paint();
      return;
    }
    const run = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      const gap = goal - shown.current;
      shown.current += gap * (1 - Math.exp(-dt * 6));
      phase.current += dt * (1.2 + Math.abs(gap) * 9);
      if (Math.abs(gap) < 0.002) {
        shown.current = goal;
        paint();
        return;
      }
      paint();
      frame = requestAnimationFrame(run);
    };
    if (shown.current !== goal) frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [value, root]);

  return (
    <section className={s.hero}>
      <h1>
        Hear the room, <span>or don't</span>
      </h1>
      <svg className={s.wave} viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
        <path ref={line} d={wavePath(0, 0)} vectorEffect="non-scaling-stroke" />
      </svg>
      <div className={s.phones}>
        {(Object.keys(finishes) as Finish[]).map((f) => (
          // biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand
          <img
            key={f}
            src={finishes[f].src}
            alt={
              f === finish
                ? `Hollo One headphones, ${finishes[f].label.toLowerCase()} and black`
                : ""
            }
            data-on={f === finish || undefined}
            width={1240}
            height={1447}
          />
        ))}
      </div>
      <div className={s.silence}>
        <label htmlFor="silence">Turn the street down</label>
        <output htmlFor="silence">{heard(value / 100)} dB</output>
        <input
          id="silence"
          type="range"
          min={0}
          max={100}
          value={value}
          aria-valuetext={`${heard(value / 100)} decibels at your ear`}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </div>
      <div className={s.buy}>
        <fieldset>
          <legend>{finishes[finish].label}</legend>
          {(Object.keys(finishes) as Finish[]).map((f) => (
            <label key={f} style={{ background: finishes[f].colour }}>
              <input
                type="radio"
                name="finish"
                aria-label={finishes[f].label}
                checked={f === finish}
                onChange={() => setFinish(f)}
              />
            </label>
          ))}
        </fieldset>
        <p>£{ONE}</p>
        <button
          type="button"
          className={s.solid}
          onClick={() =>
            add({ id: `one-${finish}`, name: `Hollo One, ${finishes[finish].label}`, price: ONE })
          }
        >
          Put in bag
        </button>
      </div>
    </section>
  );
}
