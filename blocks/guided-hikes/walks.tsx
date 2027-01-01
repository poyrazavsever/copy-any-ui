"use client";

import { useChoice } from "./choice";
import { climb, length, roughHours, top, WALKS } from "./data";
import s from "./guided-hikes.module.css";
import { toPath, trace } from "./profile";

/** One scale for all: 19 km wide, from 1,100 m to 2,450 m. */
const SCALE = { km: 19, low: 1100, high: 2450 };

export function Walks() {
  const { walk, choose } = useChoice();
  return (
    <section className={s.walks} id="walks" aria-labelledby="walks-title">
      <h2 id="walks-title">Six walks on one scale</h2>
      <p className={s.lead}>
        A wider shape is a longer day, a higher one is more sky. Hours are walking hours: 4 km an
        hour, and one more for every 400 m up.
      </p>
      <ul>
        {WALKS.map((w) => {
          const d = toPath(trace(w.line, SCALE, 60));
          const width = (length(w) / SCALE.km) * 1000;
          return (
            <li key={w.id}>
              <button type="button" aria-pressed={w.id === walk.id} onClick={() => choose(w.id)}>
                <span className={s.name}>
                  <b>{w.name}</b>
                  {w.about}
                </span>
                <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
                  <path d={`${d}L${width} 1000L0 1000Z`} className={s.hill} />
                  <path d={d} className={s.line} />
                </svg>
                <span className={s.fact}>
                  <b>{length(w)}</b> km
                </span>
                <span className={s.fact}>
                  <b>{climb(w).toLocaleString("en-GB")}</b> m up
                </span>
                <span className={s.fact}>
                  <b>{roughHours(w)}</b> hours
                </span>
                <span className={s.hide}>, highest point {top(w)} metres</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
