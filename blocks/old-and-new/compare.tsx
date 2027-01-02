"use client";

import { RotateCcw } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Melt } from "./melt";
import s from "./old-and-new.module.css";
import { duration, freeSentence, STAFF, weekFor } from "./week";
import { WeekRows } from "./week-rows";

const APART = 1250; // how long the week stays as it was on paper

export function Compare() {
  const [staff, setStaff] = useState(STAFF.start);
  const [apart, setApart] = useState(false);
  /* slow and staggered while the hours melt, quick under the slider */
  const [melting, setMelting] = useState(false);
  const right = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const week = weekFor(staff);

  function stop() {
    for (const timer of timers.current) window.clearTimeout(timer);
    timers.current = [];
  }

  function play() {
    stop();
    setMelting(false);
    setApart(true);
    timers.current = [
      window.setTimeout(() => {
        setMelting(true);
        setApart(false);
      }, APART),
      window.setTimeout(() => setMelting(false), APART + 2300),
    ];
  }

  function change(value: number) {
    stop();
    setMelting(false);
    setApart(false);
    setStaff(value);
  }

  /* Plays once, the first time most of the right-hand week is on screen. */
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once
  useEffect(() => {
    const node = right.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!node || calm) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        timers.current.push(window.setTimeout(play, 900));
      },
      { threshold: 0.7 },
    );
    seen.observe(node);
    return () => {
      seen.disconnect();
      stop();
    };
  }, []);

  const filled = (staff - STAFF.min) / (STAFF.max - STAFF.min);

  return (
    <>
      <div className={s.staff}>
        <label htmlFor="old-and-new-staff">People on your rota</label>
        <output htmlFor="old-and-new-staff">{staff}</output>
        <input
          id="old-and-new-staff"
          type="range"
          min={STAFF.min}
          max={STAFF.max}
          value={staff}
          style={{ "--filled": filled } as CSSProperties}
          onChange={(event) => change(Number(event.target.value))}
        />
      </div>

      <div className={s.side}>
        <div className={s.sum}>
          <h3>On paper</h3>
          <p className={s.total}>{duration(week.before)}</p>
          <p className={s.note}>of office work a week</p>
        </div>
        <WeekRows blocks={week.blocks} time="before" />
      </div>

      <div
        className={s.side}
        ref={right}
        data-apart={apart || undefined}
        data-melting={melting || undefined}
      >
        <div className={s.sum}>
          <h3>With Clockpenny</h3>
          <p className={s.total}>{duration(week.after)}</p>
          <p className={s.note} aria-live="polite">
            {freeSentence(week.free)}
          </p>
          <button type="button" className={s.again} onClick={play}>
            <RotateCcw size={18} strokeWidth={2} aria-hidden="true" />
            <span>Play again</span>
          </button>
        </div>
        <WeekRows blocks={week.blocks} time="after" apart={apart}>
          <Melt pieces={week.pieces} free={week.free} won={week.won} apart={apart} />
        </WeekRows>
      </div>
    </>
  );
}
