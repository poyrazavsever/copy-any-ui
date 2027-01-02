"use client";

import { type CSSProperties, useState } from "react";
import { batteryDay, MAX_STREAM } from "./data";
import s from "./hearing-aids.module.css";

export function Battery() {
  const [streamed, setStreamed] = useState(2);
  const day = batteryDay(streamed);
  const spoken = `${streamed} ${streamed === 1 ? "hour" : "hours"}`;
  return (
    <section className={s.battery} id="battery" aria-labelledby="battery-title">
      <h2 id="battery-title">In at seven, out at eleven</h2>
      <p className={s.left} aria-live="polite">
        <strong>{day.bedtime}%</strong>
        <span>left at bedtime, about {day.spare} more hours</span>
      </p>
      <div className={s.hours} aria-hidden="true">
        {day.hours.map((h) => (
          <div key={h.hour} data-streaming={h.streaming}>
            <i style={{ "--left": h.left / 100 } as CSSProperties} />
            <span>{h.hour}</span>
          </div>
        ))}
      </div>
      <div className={s.stream}>
        <label htmlFor="streamed">
          Calls and music through them <b>{spoken}</b>
        </label>
        <input
          id="streamed"
          type="range"
          min={0}
          max={MAX_STREAM}
          value={streamed}
          aria-valuetext={`${spoken}, ${day.bedtime}% left at bedtime`}
          style={{ "--fill": `${(streamed / MAX_STREAM) * 100}%` } as CSSProperties}
          onChange={(e) => setStreamed(Number(e.target.value))}
        />
      </div>
      <p className={s.charging}>
        They charge in their case overnight. Forgot? Half an hour gives you about six hours.
      </p>
    </section>
  );
}
