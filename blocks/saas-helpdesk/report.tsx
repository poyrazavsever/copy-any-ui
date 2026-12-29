"use client";

import { useState } from "react";
import { average, HOURS, TOTAL } from "./data";
import s from "./saas-helpdesk.module.css";

const TOP = 45;

export function Report() {
  const [covered, setCovered] = useState(false);
  const [hour, setHour] = useState(13);
  const key = covered ? "covered" : "wait";
  const picked = HOURS.find((h) => h.hour === hour) ?? HOURS[0];

  return (
    <section className={s.report} id="report" aria-labelledby="report-title">
      <div className={s.reportHead}>
        <h2 id="report-title">Lunch is when people wait</h2>
        <p>
          One chart, once a week. It shows how long customers wait for the first answer, by the hour
          they wrote.
        </p>
      </div>

      <div className={s.average} aria-live="polite">
        <strong>{average(key)}</strong>
        <span>
          minutes to the first answer, on average, across {TOTAL} conversations in one week
        </span>
      </div>

      <div>
        <ul className={s.chart} aria-label="Minutes to the first answer by hour">
          {HOURS.map((h) => (
            <li key={h.hour}>
              <button
                type="button"
                aria-pressed={h.hour === hour}
                aria-label={`${h.hour}:00, ${h[key]} minutes, ${h.count} conversations`}
                onClick={() => setHour(h.hour)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHour(h.hour)}
                onFocus={() => setHour(h.hour)}
              >
                <span className={s.column}>
                  <i style={{ transform: `scaleY(${h[key] / TOP})` }} />
                  <b style={{ bottom: `${(h[key] / TOP) * 100}%` }}>{h[key]}</b>
                </span>
                <span className={s.hour}>{h.hour}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className={s.reading}>
          <p>
            Between {picked.hour}:00 and {picked.hour + 1}:00, {picked.count} people wrote. They
            waited {picked[key]} minutes on average.
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={covered}
            className={s.switch}
            onClick={() => setCovered(!covered)}
          >
            <i aria-hidden="true" />
            What if one of you ate later?
          </button>
        </div>
      </div>
    </section>
  );
}
