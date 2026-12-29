"use client";

import { type CSSProperties, useState } from "react";
import s from "./cafe-breakfast.module.css";

type Day = "Saturday" | "Sunday";

/** Usual wait in minutes for a table of two to four, every half hour from 8:00 to 14:30. */
const WAITS: Record<Day, number[]> = {
  Saturday: [0, 0, 10, 20, 35, 45, 50, 45, 35, 25, 15, 5, 0, 0],
  Sunday: [0, 0, 5, 15, 30, 45, 55, 55, 50, 40, 25, 15, 5, 0],
};
const LONGEST = 60;

const clock = (minutes: number) =>
  `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
const slot = (i: number) => 480 + i * 30;

export function Waiting() {
  const [day, setDay] = useState<Day>("Saturday");
  const [at, setAt] = useState(6);
  const waits = WAITS[day];
  const wait = waits[at];
  // The closest half hour with ten minutes or less, the earlier one when both are as close.
  const calm = waits
    .map((minutes, i) => ({ minutes, i, away: Math.abs(i - at) }))
    .filter((x) => x.minutes <= 10)
    .sort((a, b) => a.away - b.away || a.i - b.i)[0];

  return (
    <section className={s.waiting} id="waiting" aria-labelledby="waiting-title">
      <div className={s.waitHead}>
        <h2 id="waiting-title">How long you will wait at the weekend</h2>
        <fieldset className={s.days}>
          <legend className={s.unseen}>Day</legend>
          {(["Saturday", "Sunday"] as const).map((name) => (
            <label key={name}>
              <input
                type="radio"
                name="wait-day"
                checked={day === name}
                onChange={() => setDay(name)}
              />
              <span>{name}</span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className={s.answer} aria-live="polite">
        <p className={s.minutes}>{wait ? `${wait} min` : "No wait"}</p>
        <p>
          {wait
            ? `Walk in at ${clock(slot(at))} on ${day} and you sit down around ${clock(slot(at) + wait)}. `
            : `Walk in at ${clock(slot(at))} on ${day} and pick your table. `}
          {wait > 10 &&
            `At ${clock(slot(calm.i))} it is ${calm.minutes ? `${calm.minutes} minutes` : "straight in"}.`}
        </p>
      </div>

      <fieldset className={s.chart}>
        <legend className={s.unseen}>Time you walk in</legend>
        {waits.map((minutes, i) => (
          <label key={slot(i)} style={{ "--h": minutes / LONGEST } as CSSProperties}>
            <input
              type="radio"
              name="wait-time"
              checked={at === i}
              onChange={() => setAt(i)}
              aria-label={`${clock(slot(i))}, ${minutes ? `${minutes} minutes` : "no wait"}`}
            />
            <span className={s.barBox}>
              <span className={s.bar} />
              <span className={s.barValue}>{minutes}</span>
            </span>
            <span className={s.barTime}>{clock(slot(i))}</span>
          </label>
        ))}
      </fieldset>
      <p className={s.waitNote}>
        For two to four people, in minutes. We take no bookings on Saturday and Sunday: give your
        name at the door and we call you.
      </p>
    </section>
  );
}
