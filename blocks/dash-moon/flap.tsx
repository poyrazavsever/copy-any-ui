"use client";

import { useRef } from "react";
import { type Clock, useClock } from "./clock";
import s from "./dash-moon.module.css";

/** Slow off the hinge, quick over the top: a leaf with some weight. */
const fall = (t: number) => {
  const a = t ** 1.55;
  return a / (a + (1 - t) ** 1.55);
};

/** One leaf of a flip calendar. It turns with the date and stands wherever the hand leaves it. */
export function Flap({
  clock,
  first,
  read,
  className,
}: {
  clock: Clock;
  first: string;
  read: (day: number) => string;
  className?: string;
}) {
  const box = useRef<HTMLSpanElement>(null);

  useClock(clock, (day) => {
    const el = box.current;
    if (!el) return;
    const from = Math.floor(day + 1e-4);
    const now = read(from);
    const then = read(from + 1);
    const t = now === then ? 0 : fall(Math.max(0, Math.min(1, day - from)));
    const [above, below, leaf, front, back] = el.querySelectorAll<HTMLElement>("[data-part]");
    const say = (part: HTMLElement, text: string) => {
      const word = part.firstElementChild;
      if (word && word.textContent !== text) word.textContent = text;
    };
    say(above, t > 0 ? then : now);
    say(below, now);
    leaf.style.visibility = t > 0 ? "visible" : "hidden";
    say(front, now);
    say(back, then);
    leaf.style.transform = `rotateX(${(-180 * t).toFixed(2)}deg)`;
    above.style.setProperty("--dim", (t > 0 ? 0.3 * (1 - t) ** 2 : 0).toFixed(3));
    below.style.setProperty("--dim", (0.34 * Math.sin(Math.PI * t) * t).toFixed(3));
    front.style.setProperty("--dim", (0.22 * Math.min(1, t * 2)).toFixed(3));
    back.style.setProperty("--dim", (0.26 * Math.min(1, (1 - t) * 2)).toFixed(3));
  });

  return (
    <span ref={box} className={`${s.flap} ${className ?? ""}`}>
      <span data-part="" className={s.above}>
        <span>{first}</span>
      </span>
      <span data-part="" className={s.below}>
        <span>{first}</span>
      </span>
      <span data-part="" className={s.leaf}>
        <span data-part="" className={s.above}>
          <span>{first}</span>
        </span>
        <span data-part="" className={`${s.below} ${s.back}`}>
          <span>{first}</span>
        </span>
      </span>
    </span>
  );
}
