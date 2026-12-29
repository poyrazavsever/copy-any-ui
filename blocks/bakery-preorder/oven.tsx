"use client";

import { type CSSProperties, useState } from "react";
import s from "./bakery-preorder.module.css";
import { BREADS, clock, OVEN } from "./bread";
import { BreadArt } from "./drawings";

const FROM = 300;
const TO = 660;
const at = (min: number) => (min - FROM) / (TO - FROM);

/** The morning as a line from 5:00 to 11:00. Drag to the time you pass by. */
export function Oven() {
  const [now, setNow] = useState(505);
  const out = OVEN.filter((o) => o.at <= now);
  const latest = out[out.length - 1];
  const next = OVEN.find((o) => o.at > now);
  const ago = now - latest.at;
  const warm = `${ago ? `the ${BREADS[latest.id].many} are ${ago} minutes old` : `the ${BREADS[latest.id].many} come out right now`}`;

  return (
    <section className={s.oven} id="oven" aria-labelledby="oven-title">
      <h2 id="oven-title">Out of the oven today, Monday</h2>
      <p className={s.warm}>
        At {clock(now)} {warm}.{" "}
        {next
          ? `Next, at ${clock(next.at)}: ${BREADS[next.id].many}.`
          : "That was the last tray of the day."}
      </p>

      <div className={s.morning}>
        <ol>
          {OVEN.map((o) => (
            <li
              key={o.at}
              data-out={o.at <= now}
              style={{ "--at": at(o.at), "--w": BREADS[o.id].w } as CSSProperties}
            >
              <BreadArt id={o.id} />
              <time>{clock(o.at)}</time>
              <span>
                {BREADS[o.id].name}
                {o.again && ", again"}
              </span>
            </li>
          ))}
        </ol>
        <div className={s.line} style={{ "--now": at(now) } as CSSProperties}>
          <input
            type="range"
            min={FROM}
            max={TO}
            step={5}
            value={now}
            aria-label="Time you pass by"
            aria-valuetext={`${clock(now)}, ${warm}`}
            onChange={(e) => setNow(+e.target.value)}
          />
          <div className={s.hours} aria-hidden="true">
            {[5, 6, 7, 8, 9, 10, 11].map((h) => (
              <span key={h} style={{ "--at": at(h * 60) } as CSSProperties}>
                {h}:00
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
