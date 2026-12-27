"use client";

import { Minus, Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { clock, FIRST_HOUR, LAST_HOUR, lanes } from "./lido";
import { usePool } from "./store";
import s from "./swim-lido.module.css";

export function Lanes() {
  const { hour, setHour, mine, swim, leave, caps } = usePool();
  const total = caps.reduce((a, b) => a + b, 0);
  const there = mine?.hour === hour ? mine : null;
  const lane = lanes.find((l) => l.id === mine?.lane);

  return (
    <section id="lanes" className={s.lanes} data-deck aria-labelledby="lanes-title">
      <ul className={s.signs}>
        {lanes.map((l, i) => {
          const left = l.holds - caps[i];
          const yours = there?.lane === l.id;
          return (
            <li key={l.id}>
              <h3>{l.name}</h3>
              <p className={s.left}>
                <b>{left}</b> <span>{left === 1 ? "place" : "places"} left</span>
              </p>
              <p className={s.note}>{l.note}</p>
              <p className={s.speed}>{l.seconds} seconds a length</p>
              <button
                type="button"
                className={s.button}
                data-kind={yours ? "yours" : "quiet"}
                disabled={!yours && left === 0}
                aria-label={yours ? `Get out of the ${l.name} lane` : `Swim in the ${l.name} lane`}
                onClick={() => (yours ? leave() : swim(l.id))}
              >
                {yours ? "Get out" : left === 0 ? "Full" : "Get in"}
              </button>
            </li>
          );
        })}
      </ul>
      <div className={s.when}>
        <h2 id="lanes-title">
          {total} in the water <span>at {clock(hour)}</span>
        </h2>
        <div className={s.dial}>
          <button
            type="button"
            aria-label="An hour earlier"
            disabled={hour === FIRST_HOUR}
            onClick={() => setHour(hour - 1)}
          >
            <Minus aria-hidden="true" />
          </button>
          <input
            type="range"
            className={s.float}
            min={FIRST_HOUR}
            max={LAST_HOUR}
            value={hour}
            onChange={(e) => setHour(Number(e.target.value))}
            aria-label="Hour of the day"
            aria-valuetext={`${clock(hour)}, ${total} swimming`}
            style={{ "--at": (hour - FIRST_HOUR) / (LAST_HOUR - FIRST_HOUR) } as CSSProperties}
          />
          <button
            type="button"
            aria-label="An hour later"
            disabled={hour === LAST_HOUR}
            onClick={() => setHour(hour + 1)}
          >
            <Plus aria-hidden="true" />
          </button>
        </div>
        <p className={s.status} role="status">
          {mine && lane
            ? `We keep you a place in the ${lane.name.toLowerCase()} lane at ${clock(mine.hour)}. Yours is the pink cap.`
            : "A usual weekday in June. Pick an hour and the swimmers above come and go."}
        </p>
      </div>
    </section>
  );
}
