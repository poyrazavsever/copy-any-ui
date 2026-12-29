"use client";

import { useState } from "react";
import s from "./saas-forms.module.css";

const WAYS = [
  {
    answer: "No",
    asks: "Which number can we call?",
    ends: "Rings Hamza’s phone at once",
    said: "The day is never asked. With an open door, today is the only day that counts.",
    wide: "M0 124C60 124 40 24 100 24",
    small: "M28 0C28 40 2 24 2 64",
  },
  {
    answer: "Yes",
    asks: "Which day suits you?",
    ends: "Waits in the list for Monday",
    said: "The phone number is never asked. A door that locks can wait for a letter.",
    wide: "M0 124C60 124 40 224 100 224",
    small: "M28 0C28 40 54 24 54 64",
  },
];

export function Logic() {
  const [way, setWay] = useState(0);
  // The line stands finished on arrival and only runs once somebody answers.
  const [run, setRun] = useState(false);

  const fork = (shape: "wide" | "small") => (
    <svg
      className={shape === "wide" ? s.fork : s.forkSmall}
      viewBox={shape === "wide" ? "0 0 100 248" : "0 0 100 64"}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {WAYS.map((w) => (
        <path key={w.answer} d={w[shape]} />
      ))}
      <path key={`on-${way}`} data-on="" d={WAYS[way][shape]} />
    </svg>
  );

  return (
    <section className={s.logic} id="logic" aria-labelledby="logic-title">
      <h2 id="logic-title">The next question depends on the last answer</h2>
      <div className={s.flow} data-run={run || undefined}>
        <div className={s.trunk}>
          <h3 id="logic-ask">Can you still lock the door?</h3>
        </div>
        {fork("wide")}
        {fork("small")}
        <fieldset className={`${s.bare} ${s.ways}`} aria-labelledby="logic-ask">
          {WAYS.map((w, i) => (
            <div key={w.answer} className={s.way} data-on={i === way || undefined}>
              <button
                type="button"
                aria-pressed={i === way}
                onClick={() => {
                  setWay(i);
                  setRun(true);
                }}
              >
                {w.answer}
              </button>
              <p>{w.asks}</p>
              <p>{w.ends}</p>
            </div>
          ))}
        </fieldset>
      </div>
      <p className={s.said} aria-live="polite">
        {WAYS[way].said}
      </p>
    </section>
  );
}
