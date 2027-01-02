"use client";

import { useState } from "react";
import { WAYS, type WayId } from "./hostel";
import s from "./town-hostel.module.css";

const ROUTE: Record<WayId, string> = {
  walk: "M150 120L268 222L420 222L560 372L560 490",
  bus: "M150 120H640L792 262V560H640L560 560V490",
  taxi: "M150 120H640L792 262V560H640L560 560V490",
};

/** A small town plan. The river runs across it, the chosen way is drawn on top. */
export function Way() {
  const [id, setId] = useState<WayId>("walk");
  const way = WAYS.find((item) => item.id === id) ?? WAYS[0];

  return (
    <section className={s.way} id="way" aria-labelledby="way-title">
      <div className={s.map}>
        <svg
          viewBox="0 0 900 680"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Plan of Ashlode: the station is north of the river, the hostel on the south bank by the footbridge."
        >
          <rect width="900" height="680" fill="#dcd1fb" />
          <path
            d="M-40 300C140 300 200 430 380 430S640 330 940 400V300C640 230 560 330 380 330S140 200-40 200Z"
            fill="#5a41b8"
          />
          <g fill="none" stroke="#fff" strokeWidth="20" strokeLinejoin="round">
            <path d="M-20 120H640L792 262V560H-20M420-20V222L560 372V700M150 120L268 222H420M640 120V-20M792 262L920 230M792 560H920M260 560V700" />
          </g>
          <path
            d="M600 180h70v44h-70zM200 20h120v56H200zM470 20h120v56H470zM300 120"
            fill="#c3b2f3"
          />
          <path d="M70 600h130v60H70zM320 604h170v60H320zM620 604h130v60H620z" fill="#c3b2f3" />
          <path d="M60 470q60-44 140 0q40 60-40 60H70q-50-10-10-60z" fill="#3c9a4a" />
          <path
            key={id}
            className={s.route}
            d={ROUTE[id]}
            pathLength={1}
            fill="none"
            stroke="#ee4b2b"
            strokeWidth="11"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="150" cy="120" r="17" fill="#2a1b4f" stroke="#fff" strokeWidth="6" />
          <path d="M524 496V462L560 436L596 462V496Z" fill="#fff" />
          <path
            d="M514 468L560 434L606 468"
            fill="none"
            stroke="#ee4b2b"
            strokeWidth="12"
            strokeLinejoin="miter"
          />
          <path d="M551 496v-20h18v20z" fill="#2a1b4f" />
        </svg>
        <span data-at="station">Station</span>
        <span data-at="market">Market Place</span>
        <span data-at="river">River Lode</span>
        <span data-at="home">The Moorhen</span>
      </div>

      <div className={s.wayText}>
        <h2 id="way-title">From the station to the sofa</h2>
        <fieldset className={s.switch}>
          <legend>How to get here</legend>
          {WAYS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === id}
              onClick={() => setId(item.id)}
            >
              {item.name}
            </button>
          ))}
        </fieldset>
        <div aria-live="polite">
          <p className={s.minutes}>
            <b>{way.minutes} minutes</b>
            <span>{way.cost}</span>
          </p>
          <ol>
            {way.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
