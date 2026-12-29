"use client";

import type { CSSProperties } from "react";
import { useCanteen } from "./canteen";
import s from "./lunch-canteen.module.css";
import { RIDE, STOPS } from "./menu";

function Wheel({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 100)`}>
      <g className={s.wheel}>
        <circle r="31" fill="none" stroke="currentColor" strokeWidth="5" />
        <path
          d="M-29 0H29M0-29V29M-20.5-20.5L20.5 20.5M20.5-20.5L-20.5 20.5"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </g>
      <circle r="4.5" fill="currentColor" />
    </g>
  );
}

export function Bike() {
  const { stop, setStop } = useCanteen();
  const at = (minutes: number) => ({ "--p": minutes / RIDE }) as CSSProperties;

  return (
    <section className={s.bike} id="bike" aria-labelledby="bike-title">
      <h2 id="bike-title">
        Leaves at 11:30.
        <br />
        Last door by 12:15.
      </h2>
      <p className={s.bikeText}>
        One rider, one box, five stops. Tap yours to see when to put the kettle on.
      </p>

      <div className={s.road} style={at(STOPS[stop].minutes)}>
        <div className={s.rider}>
          <svg viewBox="0 0 220 134" aria-hidden="true">
            <Wheel x={45} />
            <Wheel x={174} />
            <g
              fill="none"
              stroke="var(--sec-accent)"
              strokeWidth="6.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d="M45 100H98L82 48M45 100L85 58L148 54L98 100M146 46L152 66L174 100" />
            </g>
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="5.5"
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <path d="M146 46L142 31H160M81 45L78 35M68 33H92" />
              <path d="M98 100L108 114M102 114H115M20 62H72M30 62L45 100" />
            </g>
            <circle cx="98" cy="100" r="8" fill="currentColor" />
            <rect x="8" y="8" width="54" height="52" rx="4" fill="var(--sec-olive)" />
            <path d="M8 22H62" stroke="var(--sec-bg)" strokeWidth="3" />
          </svg>
        </div>
        <div className={s.line} aria-hidden="true">
          <i style={at(0)} />
          {STOPS.map((x) => (
            <i key={x.street} style={at(x.minutes)} />
          ))}
        </div>
        <fieldset className={s.stops}>
          <legend className={s.hidden}>Your stop</legend>
          <p>
            <span>
              <b>11:30</b>
              Our kitchen
            </span>
          </p>
          {STOPS.map((x, i) => (
            <label key={x.street} style={at(x.minutes)}>
              <input type="radio" name="stop" checked={i === stop} onChange={() => setStop(i)} />
              <span>
                <b>{x.time}</b>
                {x.street}
              </span>
            </label>
          ))}
        </fieldset>
      </div>
    </section>
  );
}
