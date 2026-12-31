"use client";

import type { CSSProperties } from "react";
import s from "./money-app.module.css";
import { BILLS, DAYS, evening, pounds } from "./month";
import { useDay } from "./store";

const ALL = Array.from({ length: DAYS }, (_, i) => i + 1);

/** The month as a ruler. Bills are the long marks. */
export function Scale() {
  const { day, setDay } = useDay();
  const now = evening(day);
  return (
    <div className={s.scale} style={{ "--at": (day - 1) / (DAYS - 1) } as CSSProperties}>
      <div className={s.track}>
        <div className={s.marks} aria-hidden="true">
          {ALL.map((d) => (
            <span
              key={d}
              data-bill={BILLS.some((b) => b.day === d)}
              data-past={d <= day}
              data-label={d === 1 || d % 5 === 0 ? d : undefined}
            />
          ))}
        </div>
        <span className={s.knob} aria-hidden="true">
          {day}
        </span>
        <input
          type="range"
          min={1}
          max={DAYS}
          value={day}
          aria-label="Day of the month"
          aria-valuetext={`${day} November, ${pounds(now.left)} left to spend`}
          onChange={(e) => setDay(Number(e.target.value))}
        />
      </div>
      <p>Drag through November. The long marks are bills.</p>
    </div>
  );
}
