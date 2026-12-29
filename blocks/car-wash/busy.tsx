"use client";

import { type CSSProperties, useState } from "react";
import s from "./car-wash.module.css";
import { DAYS, PER_CAR } from "./wash";

const MOST = 4;

export function Busy() {
  const [dayId, setDay] = useState("sat");
  const [picked, setHour] = useState(11);
  const day = DAYS.find((d) => d.id === dayId) ?? DAYS[0];
  const last = day.from + day.cars.length - 1;
  const hour = Math.min(last, Math.max(day.from, picked));
  const cars = day.cars[hour - day.from];
  const quietest = Math.min(...day.cars);
  const calm = day.cars.flatMap((c, i) => (c === quietest ? [`${day.from + i}:00`] : []));

  return (
    <section className={s.busy} id="busy" aria-labelledby="busy-title">
      <div className={s.busyHead}>
        <h2 id="busy-title">When the queue is short</h2>
        <fieldset className={s.days}>
          <legend className={s.hidden}>Day</legend>
          {DAYS.map((d) => (
            <label key={d.id}>
              <input
                type="radio"
                name="day"
                checked={d.id === dayId}
                onChange={() => setDay(d.id)}
              />
              <span>{d.name}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <fieldset className={s.hoursRow}>
        <legend className={s.hidden}>Hour</legend>
        {day.cars.map((c, i) => {
          const h = day.from + i;
          return (
            <label key={h}>
              <input
                type="radio"
                name="hour"
                checked={h === hour}
                onChange={() => setHour(h)}
                aria-label={`${h}:00, ${c} ${c === 1 ? "car" : "cars"} waiting`}
              />
              <span className={s.hourBar} style={{ "--h": c / MOST } as CSSProperties} />
              <span className={s.hourName}>{h}</span>
            </label>
          );
        })}
      </fieldset>
      <p className={s.wait} aria-live="polite">
        <b>
          {hour}:00, {cars === 0 ? "drive straight in" : `about ${cars * PER_CAR} minutes`}
        </b>
        <span>
          {cars === 0
            ? "Usually nobody is waiting."
            : `Usually ${cars} ${cars === 1 ? "car is" : "cars are"} waiting, ${PER_CAR} minutes each.`}{" "}
          Quietest at {calm.join(", ")}.
        </span>
      </p>
    </section>
  );
}
