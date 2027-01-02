"use client";

import { useState } from "react";
import s from "./bowling-alley.module.css";
import { HOUSE, PARTY, pounds } from "./data";

const GUESTS = Array.from({ length: PARTY.most }, (_, i) => i + 1);
const HATS = ["var(--page-mint)", "#fff", "var(--page-mint-mid)"];

export function Party() {
  const [count, setCount] = useState(8);
  return (
    <section className={s.party} id="birthdays" aria-labelledby="party-title">
      <h2 id="party-title">Birthdays with the bumpers up</h2>
      <div className={s.partyText}>
        <p>
          With bumpers along the gutter, every ball gets there. An hour on two lanes side by side,
          then an hour at the long table with pizza and lemonade. Shoes are in the price, and
          grown-ups who only watch cost nothing.
        </p>
        <p>Saturdays and Sundays at 10:00, 12:00 and 14:00. Bring the cake, we have the knife.</p>
      </div>
      <div className={s.partySum}>
        <label>
          <span>{count} children</span>
          <input
            type="range"
            min={PARTY.least}
            max={PARTY.most}
            value={count}
            onChange={(event) => setCount(Number(event.target.value))}
          />
        </label>
        <p className={s.partyPrice} aria-live="polite">
          {pounds(count * PARTY.childPrice)}
        </p>
        <p>
          {pounds(PARTY.childPrice)} each, {PARTY.least} to {PARTY.most} children.
        </p>
        <a className={s.button} href={`mailto:${HOUSE.mail}?subject=Birthday`}>
          Ask for a date
        </a>
      </div>
      <svg className={s.guests} viewBox="0 0 1200 285" aria-hidden="true" focusable="false">
        {GUESTS.map((n) => (
          <g
            key={n}
            className={s.guest}
            data-here={n <= count}
            style={{ transitionDelay: `${(n % 3) * 30}ms` }}
          >
            <g transform={`translate(${n * 92.5} 285) scale(13.4)`}>
              <use href="#pinfold-pin" />
              <path d="M-1.15-14.35L.25-19.6L1.3-14.1Q.1-13.5-1.15-14.35Z" fill={HATS[n % 3]} />
              <circle cx=".25" cy="-19.7" r=".42" fill="#fff" />
            </g>
          </g>
        ))}
      </svg>
    </section>
  );
}
