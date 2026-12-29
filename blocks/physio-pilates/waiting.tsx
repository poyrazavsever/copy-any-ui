"use client";

import { useState } from "react";
import s from "./physio-pilates.module.css";
import { waitingRule } from "./studio";

const wait = (minutes: number) =>
  minutes === 0
    ? "Straight away"
    : minutes < 60
      ? `After ${minutes} minutes at most`
      : `After ${minutes / 60} ${minutes === 60 ? "hour" : "hours"} at most`;

export function Waiting() {
  const [gone, setGone] = useState(6);
  const hours = 24 - gone;
  const rule = waitingRule(hours);
  const label = `${hours} ${hours === 1 ? "hour" : "hours"}`;

  return (
    <section className={s.waiting} id="waiting" aria-labelledby="waiting-title">
      <h2 id="waiting-title">Full? Get in line.</h2>
      <div className={s.waitTool}>
        <label htmlFor="sc-hours">
          Somebody cancels <output>{label}</output> before class
        </label>
        <input
          id="sc-hours"
          type="range"
          min={0}
          max={23}
          value={gone}
          aria-valuetext={`${label} before class`}
          onChange={(event) => setGone(Number(event.target.value))}
        />
        <div className={s.waitEnds} aria-hidden="true">
          <span>A day before</span>
          <span>1 hour</span>
        </div>
      </div>
      <div className={s.waitRule} aria-live="polite">
        <h3>{rule.title}</h3>
        <p>{rule.text}</p>
      </div>
      <dl className={s.waitLine}>
        {["First", "Second", "Third"].map((name, i) => (
          <div key={name}>
            <dt>{name} in line hears</dt>
            <dd>{wait(rule.gap * i)}</dd>
          </div>
        ))}
      </dl>
      <p className={s.waitNote}>
        Joining costs nothing and we never book you in without a yes. If you cancel less than 12
        hours before, the class is charged, unless somebody from the line takes your place.
      </p>
    </section>
  );
}
