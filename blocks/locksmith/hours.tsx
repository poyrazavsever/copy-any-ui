"use client";

import { type CSSProperties, useState } from "react";
import s from "./locksmith.module.css";
import { DAY_FROM, DAY_TO, rangeText } from "./rules";

const clock = (hour: number) => `${Math.floor(hour)}:${hour % 1 ? "30" : "00"}`;

export function Hours() {
  const [hour, setHour] = useState(22);
  const [holiday, setHoliday] = useState(false);
  const night = holiday || hour < DAY_FROM || hour >= DAY_TO;
  const text = `${night ? "night" : "day"} price, ${rangeText({ hour: night ? "night" : "day" })}`;

  return (
    <section className={s.hours} id="hours" aria-labelledby="hours-title">
      <h2 id="hours-title">
        Somebody picks up at <span>{clock(hour)}</span>
      </h2>
      <p className={s.rate}>You pay the {text}.</p>
      <div
        className={s.day}
        data-holiday={holiday ? "" : undefined}
        style={{ "--hour": hour } as CSSProperties}
      >
        <div className={s.bar} aria-hidden="true">
          <i />
        </div>
        <input
          type="range"
          min={0}
          max={23.5}
          step={0.5}
          value={hour}
          aria-label="Time you call"
          aria-valuetext={`${clock(hour)}, ${text}`}
          onChange={(event) => setHour(Number(event.target.value))}
        />
        <p className={s.scale} aria-hidden="true">
          <span>0:00</span>
          <span>7:00</span>
          <span>19:00</span>
          <span>24:00</span>
        </p>
      </div>
      <div className={s.holidays}>
        <label>
          <input
            type="checkbox"
            checked={holiday}
            onChange={(event) => setHoliday(event.target.checked)}
          />
          <span>It is a bank holiday</span>
        </label>
        <p>
          The night price runs all day on New Year’s Day, Good Friday, Easter Monday, the early May,
          spring and summer bank holidays, Christmas Day and Boxing Day. Ordinary Saturdays and
          Sundays cost the same as a Tuesday.
        </p>
      </div>
    </section>
  );
}
