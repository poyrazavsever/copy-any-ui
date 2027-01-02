"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { type CSSProperties, useState } from "react";
import { AgeSwitch, useAge } from "./age";
import { AGES, clock, DAY, DAY_END, DAY_START, type Hour, YEAR } from "./data";
import s from "./private-school.module.css";
import { ThingArt } from "./things";

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
const share = (minutes: number) => (minutes / (DAY_END - DAY_START)) * 100;
const size = (h: Hour) => ({ "--share": share(h.to - h.from) }) as CSSProperties;

export function Day() {
  const { age, setAge } = useAge();
  const [picked, setPicked] = useState(5);
  const hours = DAY[age];
  const now = hours[picked];

  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <div className={s.dayHead}>
        <h2 id="day-title">Eight to four, hour by hour</h2>
        <AgeSwitch legend="Age" />
      </div>

      <div className={s.chart}>
        <div className={s.hours} aria-hidden="true">
          {HOURS.map((h) => (
            <span key={h} style={{ left: `${share(h * 60 - DAY_START)}%` }}>
              {h}
            </span>
          ))}
        </div>
        {AGES.map((a) =>
          a === age ? (
            <ol key={a} className={s.lane} aria-label={`Wednesday at ${a}, ${YEAR[a]}`}>
              {DAY[a].map((h, n) => (
                <li key={h.from} style={size(h)} data-kind={h.kind}>
                  <button
                    type="button"
                    aria-pressed={n === picked}
                    aria-label={`${clock(h.from)}, ${h.name}`}
                    data-slim={h.to - h.from < 30}
                    onClick={() => setPicked(n)}
                  >
                    <span className={s.laneTime}>{clock(h.from)}</span>
                    <span className={s.laneName}>{h.name}</span>
                  </button>
                  {n === picked && (
                    <p className={s.laneText}>
                      {h.text} <b>{h.where}</b>
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <button
              key={a}
              type="button"
              className={s.laneShut}
              aria-label={`Show the day at ${a}`}
              onClick={() => setAge(a)}
            >
              {DAY[a].map((h) => (
                <span key={h.from} style={size(h)} data-kind={h.kind} />
              ))}
              <b>{a}</b>
            </button>
          ),
        )}
      </div>

      <div className={s.moment}>
        <div className={s.momentArt}>
          <ThingArt key={now.thing} id={now.thing} />
        </div>
        <div className={s.momentText} aria-live="polite">
          <p className={s.momentTime}>
            {clock(now.from)} to {clock(now.to)}, {now.where}
          </p>
          <h3>{now.name}</h3>
          <p>{now.text}</p>
        </div>
        <div className={s.momentStep}>
          <button
            type="button"
            aria-label="Earlier"
            disabled={picked === 0}
            onClick={() => setPicked(picked - 1)}
          >
            <ArrowLeft size={22} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Later"
            disabled={picked === hours.length - 1}
            onClick={() => setPicked(picked + 1)}
          >
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
