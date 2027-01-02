"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import type { FigureName } from "./figures";
import { Panel } from "./panel";
import s from "./treatment-cards.module.css";
import { TREATMENTS } from "./treatments";

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/** Where the panels lie on top of each other, keeps the chosen one in view while others fold. */
function follow(panel: HTMLElement) {
  if (!matchMedia("(max-width: 68.74rem)").matches) return () => {};
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const from = panel.getBoundingClientRect().top;
  const to = Math.min(from, innerHeight * 0.08);
  const start = performance.now();
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    removeEventListener("wheel", stop);
    removeEventListener("touchstart", stop);
  };
  const step = (time: number) => {
    const t = still ? 1 : Math.min(1, Math.max(0, (time - start) / 900));
    const top = from + (to - from) * (1 - (1 - t) ** 3);
    scrollBy({ top: panel.getBoundingClientRect().top - top, behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  addEventListener("wheel", stop, { passive: true });
  addEventListener("touchstart", stop, { passive: true });
  frame = requestAnimationFrame(step);
  return stop;
}

export function Panels() {
  const [open, setOpen] = useState<FigureName | null>("knee");
  const row = useRef<HTMLDivElement>(null);

  const stopFollowing = useRef<() => void>(() => {});

  useEffect(() => () => stopFollowing.current(), []);

  const toggle = (id: FigureName) => {
    stopFollowing.current();
    const panel = row.current?.querySelector<HTMLElement>(`[data-part="${id}"]`);
    if (open !== id && panel) stopFollowing.current = follow(panel);
    setOpen(open === id ? null : id);
  };

  const move = (event: KeyboardEvent, index: number) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + TREATMENTS.length) % TREATMENTS.length;
    row.current?.querySelectorAll<HTMLButtonElement>("h3 button")[next]?.focus();
  };

  return (
    <div className={s.frame}>
      <div className={s.row} ref={row} data-any={open !== null}>
        {TREATMENTS.map((treatment, index) => (
          <Panel
            key={treatment.id}
            treatment={treatment}
            open={open === treatment.id}
            onToggle={() => toggle(treatment.id)}
            onKeyDown={(event) => move(event, index)}
          />
        ))}
      </div>
    </div>
  );
}
