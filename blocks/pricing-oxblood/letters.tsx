"use client";

import { useEffect, useRef, useState } from "react";
import s from "./pricing-oxblood.module.css";

export type Question = { q: string; a: [string, string, string] };

const SHUT = [96, 96, 96];

/** One letter. The three thirds fold like a real sheet: heights and depth follow from the angles. */
function Letter({ q, a, first, id }: Question & { first: boolean; id: string }) {
  const [open, setOpen] = useState(first);
  const sheet = useRef<HTMLDivElement>(null);
  const angles = useRef(first ? [0, 0, 0] : [...SHUT]);
  const speeds = useRef([0, 0, 0]);
  const born = useRef(false);

  useEffect(() => {
    const el = sheet.current;
    if (!el) return;
    const folds = [...el.children] as HTMLElement[];
    const lay = () => {
      let y = 0;
      let z = 0;
      const all = angles.current;
      folds.forEach((fold, i) => {
        const h = fold.offsetHeight;
        const deg = Math.min(90, Math.max(-14, all[i])) * (i % 2 ? 1 : -1);
        const rad = (deg * Math.PI) / 180;
        fold.style.transform = `translate3d(0, ${y}px, ${z}px) rotateX(${deg}deg)`;
        fold.style.setProperty(
          "--shade",
          String(Math.min(1, Math.abs(deg) / 90) * (i % 2 ? 0.5 : 0.85)),
        );
        y += Math.cos(rad) * h;
        z += Math.sin(rad) * h;
      });
      el.style.height = `${Math.max(0, y)}px`;
      const shut = all.every((v) => v >= 90);
      el.style.visibility = shut ? "hidden" : "visible";
    };
    lay();
    const ro = new ResizeObserver(lay);
    for (const fold of folds) ro.observe(fold);
    if (!born.current) {
      born.current = true;
      return () => ro.disconnect();
    }

    const goal = open ? 0 : SHUT[0];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      angles.current = [goal, goal, goal];
      lay();
      return () => ro.disconnect();
    }
    let frame = 0;
    let last = performance.now();
    const start = last;
    const run = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      let moving = false;
      for (let i = 0; i < 3; i++) {
        // Opens from the top down, folds away from the bottom up.
        const wait = (open ? i : 2 - i) * (open ? 130 : 70);
        if (now - start < wait) {
          moving = true;
          continue;
        }
        const pull = (goal - angles.current[i]) * (open ? 95 : 150);
        speeds.current[i] += (pull - speeds.current[i] * (open ? 14.5 : 23)) * dt;
        angles.current[i] += speeds.current[i] * dt;
        if (Math.abs(goal - angles.current[i]) + Math.abs(speeds.current[i]) > 0.15) moving = true;
        else angles.current[i] = goal;
      }
      lay();
      if (moving) frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [open]);

  return (
    <li className={s.letter} data-open={open || undefined}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
        >
          {q}
          <span className={s.sign} aria-hidden="true" />
        </button>
      </h3>
      <div id={id} className={s.sheet} ref={sheet} data-first={first || undefined}>
        {a.map((part) => (
          <p key={part}>{part}</p>
        ))}
      </div>
    </li>
  );
}

export function Letters({ questions }: { questions: Question[] }) {
  return (
    <ul className={s.letters}>
      {questions.map((item, i) => (
        <Letter key={item.q} {...item} first={i === 0} id={`letter-${i}`} />
      ))}
    </ul>
  );
}
