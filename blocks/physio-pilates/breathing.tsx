"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import s from "./physio-pilates.module.css";
import { BREATH, breath, pose, START } from "./pose";
import { Reformer } from "./reformer";

const FIRST = breath(START);
const STILL = pose(FIRST.out, 0, FIRST.air);
/** Left alone for this many seconds, the figure rests until somebody moves again. */
const PATIENCE = BREATH * 8;

export function Breathing() {
  const svg = useRef<SVGSVGElement>(null);
  const time = useRef(START);
  const [playing, setPlaying] = useState(true);
  const [exhale, setExhale] = useState(true);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    const el = svg.current;
    if (!el || !playing) return;
    const parts = [...el.querySelectorAll<SVGElement>("[data-p]")];
    let frame = 0;
    let last = 0;
    let idle = 0;
    let seen = true;

    const draw = (now: number) => {
      const step = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      idle += step;
      time.current += step;
      const b = breath(time.current);
      const p = pose(b.out, 0, b.air);
      for (const part of parts) {
        const key = part.dataset.p as keyof typeof p;
        part.setAttribute(key === "carriage" || key === "spring" ? "transform" : "d", p[key]);
      }
      setExhale(b.exhale);
      frame = idle < PATIENCE ? requestAnimationFrame(draw) : 0;
    };
    const sync = () => {
      const run = seen && !document.hidden && idle < PATIENCE;
      if (run && !frame) {
        last = 0;
        frame = requestAnimationFrame(draw);
      } else if (!run && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const wake = () => {
      idle = 0;
      sync();
    };
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      sync();
    });
    watch.observe(el);
    document.addEventListener("visibilitychange", sync);
    const signs = ["pointermove", "pointerdown", "keydown", "scroll"];
    for (const sign of signs) addEventListener(sign, wake, { passive: true });
    sync();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      document.removeEventListener("visibilitychange", sync);
      for (const sign of signs) removeEventListener(sign, wake);
    };
  }, [playing]);

  return (
    <div className={s.breathing}>
      <svg
        ref={svg}
        viewBox="104 60 760 270"
        role="img"
        aria-label="A person lies on a reformer and presses the carriage away with both legs, then lets the springs bring it home"
      >
        <Reformer pose={STILL} riser />
      </svg>
      <div className={s.breathWord}>
        <p aria-hidden="true">
          <span data-on={exhale}>Breathe out</span>
          <span data-on={!exhale}>Breathe in</span>
        </p>
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          aria-label={playing ? "Pause the figure" : "Let the figure move"}
        >
          {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
        </button>
      </div>
    </div>
  );
}
