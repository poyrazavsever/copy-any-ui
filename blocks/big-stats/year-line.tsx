"use client";

import { Pause, Play } from "lucide-react";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import s from "./big-stats.module.css";
import { LAST, whole, YEARS } from "./years";

type Props = { index: number; onChange: (index: number) => void };

const STEP_MS = 1100;

/** Twelve years on one line: slide, use the arrow keys, or let them play once. */
export function YearLine({ index, onChange }: Props) {
  const [playing, setPlaying] = useState(false);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      onChange(index + 1);
      if (index + 1 >= LAST) setPlaying(false);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, index, onChange]);

  useEffect(() => {
    if (!playing || !row.current) return;
    const stop = () => setPlaying(false);
    const seen = new IntersectionObserver(([entry]) => !entry.isIntersecting && stop());
    seen.observe(row.current);
    document.addEventListener("visibilitychange", stop);
    return () => {
      seen.disconnect();
      document.removeEventListener("visibilitychange", stop);
    };
  }, [playing]);

  const toggle = () => {
    if (!playing && index === LAST) onChange(0);
    setPlaying(!playing);
  };

  return (
    <div className={s.line} ref={row}>
      <button
        type="button"
        className={s.play}
        onClick={toggle}
        aria-label={playing ? "Pause" : "Play through the years"}
      >
        {playing ? (
          <Pause size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        ) : (
          <Play size={18} fill="currentColor" strokeWidth={0} aria-hidden="true" />
        )}
      </button>
      <div className={s.years}>
        <div className={s.scale} aria-hidden="true">
          {YEARS.map((y, i) => (
            <span
              key={y.year}
              className={s.year}
              data-on={i === index || undefined}
              style={{ "--at": i / LAST } as CSSProperties}
            >
              <span className={s.long}>{y.year}</span>
              <span className={s.short}>{`’${y.year % 100}`}</span>
            </span>
          ))}
        </div>
        <input
          type="range"
          min={0}
          max={LAST}
          step={1}
          value={index}
          aria-label="Year"
          aria-valuetext={`${YEARS[index].year}, ${whole(YEARS[index].homes)} homes financed`}
          onChange={(e) => {
            setPlaying(false);
            onChange(Number(e.target.value));
          }}
        />
      </div>
    </div>
  );
}
