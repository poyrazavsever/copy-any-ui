"use client";

import type { CSSProperties } from "react";
import s from "./scooter-rental.module.css";
import { clock, DAY, DAY_HOURS, DAY_START, price, span, wheels } from "./shop";
import { useTrip } from "./trip";

/** A day on an e-bike. Every column is as wide as the time it takes. */
export function DayRoute() {
  const { takeDay } = useTrip();
  let now = DAY_START;
  const parts = DAY.map((leg) => {
    const leave = now;
    const arrive = leave + leg.ride;
    now = arrive + (leg.stay ?? 0);
    return { ...leg, leave, arrive, on: now };
  });
  const miles = DAY.reduce((a, l) => a + l.miles, 0);

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.dayHead}>
        <h2 id="day-title">If you only have one day</h2>
        <p>
          Take an e-bike to Seal Rocks: {miles} miles in all, and three good reasons to get off.
        </p>
      </div>
      <ol
        className={s.line}
        style={
          {
            "--cols": parts.map((p) => `${p.ride}fr${p.stay ? ` ${p.stay}fr` : ""}`).join(" "),
          } as CSSProperties
        }
      >
        {parts.map((p) => (
          <li key={p.leave}>
            <div className={s.ride}>
              <b>{clock(p.leave)}</b>
              <span>{p.miles} miles</span>
            </div>
            {p.at ? (
              <div className={s.stay}>
                <b>{clock(p.arrive)}</b>
                <h3>{p.at}</h3>
                <p>{p.what}</p>
                <span>Stay {span(p.stay ?? 0)}</span>
              </div>
            ) : (
              <p className={s.home}>
                <b>{clock(p.arrive)}</b> Harbour
              </p>
            )}
          </li>
        ))}
      </ol>
      <div className={s.dayFoot}>
        <p>
          Seven hours on an e-bike is £{price(wheels("ebike"), DAY_HOURS)}, with 45 minutes in hand
          for getting lost.
        </p>
        <button className={s.button} type="button" onClick={takeDay}>
          Book this day
        </button>
      </div>
    </section>
  );
}
