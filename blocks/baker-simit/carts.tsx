"use client";

import { type CSSProperties, useState } from "react";
import s from "./baker-simit.module.css";
import { CARTS, FIRST_HOUR, PLACES, type Place } from "./data";

const LAST = FIRST_HOUR + CARTS[0].round.length - 1;

/** The hour at which a cart leaves the place where it stands at `hour`. */
function until(round: Place[], hour: number) {
  let i = hour - FIRST_HOUR;
  while (round[i + 1] === round[i]) i++;
  return FIRST_HOUR + i + 1;
}

export function Carts() {
  const [hour, setHour] = useState(8);
  return (
    <section className={s.carts} id="carts" aria-labelledby="carts-title">
      <div className={s.cartsHead}>
        <h2 id="carts-title">Three carts in town</h2>
        <p>
          Monday to Saturday, with rings from the last tray. Move the hour to find one near you.
        </p>
      </div>

      <div className={s.map}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <g className={s.canal}>
            <path d="M100 48C90 52 84 66 88 78S82 96 80 101" />
          </g>
          <g className={s.roads}>
            <path d="M-2 40H50L80 18L102 10" />
            <path d="M30 -2V15L38 64L44 102" />
            <path d="M-2 66L38 64L64 82L102 90" />
            <path d="M50 40L64 82" />
            <path d="M50 40L84 62" />
            <path d="M30 15L80 18" />
          </g>
        </svg>
        {(Object.keys(PLACES) as Place[]).map((id) => (
          <span
            key={id}
            className={s.place}
            data-place={id}
            style={{ "--x": PLACES[id].x, "--y": PLACES[id].y } as CSSProperties}
          >
            {PLACES[id].name}
          </span>
        ))}
        {CARTS.map((c) => {
          const place = PLACES[c.round[hour - FIRST_HOUR]];
          return (
            <span
              key={c.name}
              className={s.cart}
              aria-hidden="true"
              style={{ "--x": place.x, "--y": place.y } as CSSProperties}
            >
              <b>{c.name[0]}</b>
            </span>
          );
        })}
      </div>

      <div className={s.clock}>
        <label>
          <span className={s.hidden}>Hour of the day</span>
          <output className={s.hour}>{hour}:00</output>
          <input
            type="range"
            min={FIRST_HOUR}
            max={LAST}
            step={1}
            value={hour}
            aria-valuetext={`${hour}:00`}
            onChange={(e) => setHour(Number(e.target.value))}
          />
          <span className={s.ends} aria-hidden="true">
            <span>{FIRST_HOUR}:00</span>
            <span>{LAST}:00</span>
          </span>
        </label>
        <ul aria-live="polite">
          {CARTS.map((c) => {
            const id = c.round[hour - FIRST_HOUR];
            return (
              <li key={c.name}>
                <b>{c.name}</b>
                <span>{id === "oven" ? "Loading at the oven" : PLACES[id].name}</span>
                <span className={s.until}>until {until(c.round, hour)}:00</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
