"use client";

import { type CSSProperties, useState } from "react";
import { COLLECTION, pounds } from "./data";
import s from "./mattress-shop.module.css";

const LAST = 60;
const SWAP = 21;
const NIGHTS = Array.from({ length: LAST }, (_, i) => i + 1);

function status(night: number) {
  if (night < SWAP)
    return {
      title: "Give it time",
      text: `Your back is still used to the old bed. You can already send it back. A swap opens on night ${SWAP}.`,
    };
  if (night < LAST)
    return {
      title: "Swap it or send it back",
      text: `One free swap to another firmness, or your money back. ${LAST - night} ${LAST - night === 1 ? "night" : "nights"} left to decide.`,
    };
  return {
    title: "Last night to decide",
    text: "Call or write before noon tomorrow. If we hear nothing, the bed is yours and the ten-year guarantee on the core goes on.",
  };
}

export function Trial() {
  const [night, setNight] = useState(SWAP);
  const now = status(night);
  return (
    <section className={s.trial} id="trial" aria-labelledby="ms-trial">
      <h2 id="ms-trial">Sixty nights to be sure</h2>
      <div className={s.nights}>
        <div className={s.bars} aria-hidden="true">
          {NIGHTS.map((n) => (
            <i
              key={n}
              data-on={n <= night}
              style={
                {
                  "--from": n <= LAST / 2 ? "var(--sec-ink)" : "var(--sec-sky)",
                  "--to": n <= LAST / 2 ? "var(--sec-sky)" : "var(--sec-accent)",
                  "--dawn": `${Math.round((((n - 1) % (LAST / 2)) / (LAST / 2 - 1)) * 100)}%`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <input
          type="range"
          min={1}
          max={LAST}
          value={night}
          aria-label="Night of the trial"
          aria-valuetext={`Night ${night}: ${now.title}`}
          onChange={(e) => setNight(Number(e.target.value))}
        />
        <div className={s.night} aria-live="polite">
          <p>Night {night}</p>
          <div>
            <h3>{now.title}</h3>
            <p>{now.text}</p>
          </div>
        </div>
      </div>
      <dl className={s.terms}>
        <div>
          <dt>It starts</dt>
          <dd>The night we bring the bed, not the day you pay.</dd>
        </div>
        <div>
          <dt>You pay</dt>
          <dd>
            {pounds(COLLECTION)} for collection if you send it back. The swap is free, once, from
            night {SWAP}.
          </dd>
        </div>
        <div>
          <dt>You get back</dt>
          <dd>
            The full price of the mattress and the split, within five working days of collection.
          </dd>
        </div>
        <div>
          <dt>We ask</dt>
          <dd>Use a washable protector. We cannot take back a stained or torn mattress.</dd>
        </div>
        <div>
          <dt>Your rights</dt>
          <dd>This comes on top of your rights by law. It does not replace them.</dd>
        </div>
      </dl>
    </section>
  );
}
