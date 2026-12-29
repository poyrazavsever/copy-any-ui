"use client";

import { useState } from "react";
import s from "./record-store.module.css";

const jobs = [
  { part: "needle", name: "New stylus, fitted", text: "Plus the stylus, from £16.", price: 12 },
  { part: "arm", name: "Arm set and balanced", text: "The right weight, no skating.", price: 15 },
  { part: "belt", name: "New belt", text: "For decks that run slow. Belt included.", price: 18 },
  { part: "bearing", name: "Bearing cleaned and oiled", text: "Stops the rumble.", price: 25 },
  { part: "all", name: "All of it but the stylus", text: "Ready in a week.", price: 48 },
] as const;

type Part = (typeof jobs)[number]["part"];

export function Deck() {
  const [part, setPart] = useState<Part>("arm");
  const on = (p: Part) => part === p || (part === "all" && p !== "needle");

  return (
    <section className={s.service} id="service" aria-labelledby="rs-service">
      <div className={s.serviceText}>
        <h2 id="rs-service">Is it the record or the deck?</h2>
        <p>
          Often the deck. Bring it in from Tuesday to Friday and we look at it for free while you
          browse. Mains wiring we leave to a qualified electrician.
        </p>
        <fieldset className={s.jobs}>
          <legend className={s.hidden}>Turntable work and prices</legend>
          {jobs.map((j) => (
            <label key={j.part}>
              <input
                type="radio"
                name="job"
                checked={part === j.part}
                onChange={() => setPart(j.part)}
              />
              <span>
                <b>{j.name}</b>
                <small>{j.text}</small>
                <strong>£{j.price}</strong>
              </span>
            </label>
          ))}
        </fieldset>
      </div>
      <svg className={s.deck} viewBox="0 0 640 500" role="img" aria-label="A turntable from above">
        <rect className={s.deckFoot} x="14" y="18" width="626" height="482" rx="16" />
        <rect className={s.deckBody} x="0" y="0" width="626" height="482" rx="16" />
        <circle className={s.deckInk} cx="246" cy="241" r="206" />
        <circle className={s.deckGroove} cx="246" cy="241" r="172" />
        <circle className={s.deckGroove} cx="246" cy="241" r="136" />
        <circle className={s.deckGroove} cx="246" cy="241" r="102" />
        <circle className={s.deckLabel} cx="246" cy="241" r="68" />
        <path
          className={s.deckBelt}
          data-on={on("belt")}
          d="M111.6 202.1A140 140 0 1 1 284.1 375.7L65.8 437.5A14 14 0 0 1 48.6 420.1Z"
        />
        <circle className={s.deckPart} data-on={on("bearing")} cx="246" cy="241" r="14" />
        <g className={s.deckPart} data-on={on("arm")}>
          <circle cx="540" cy="104" r="42" />
          <path d="M526 40h28v36h-28z" />
          <path d="M534 104h12v216l-92 74-8-9 88-71z" />
        </g>
        <path
          className={s.deckPart}
          data-on={on("needle")}
          d="m452 372 20 25-42 34a8 8 0 0 1-11-1l-11-14a8 8 0 0 1 1-11z"
        />
        <circle className={s.deckInk} cx="572" cy="430" r="20" />
      </svg>
    </section>
  );
}
