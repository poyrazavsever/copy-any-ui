"use client";

import { type CSSProperties, useState } from "react";
import { pounds, ROUND, roundMinutes, SAUNA_PRICE, SESSION } from "./lido";
import s from "./swim-lido.module.css";

/** The barrel at the pool side on a January evening. */
function Barrel() {
  return (
    <svg viewBox="0 0 560 440" className={s.barrel} aria-hidden="true">
      <defs>
        <radialGradient id="lido-heat" cx=".5" cy=".62" r=".7">
          <stop offset="0" stopColor="#ffe2a0" />
          <stop offset=".5" stopColor="#ffab4d" />
          <stop offset="1" stopColor="#d8622a" />
        </radialGradient>
        <linearGradient id="lido-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb35c" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffb35c" stopOpacity="0" />
        </linearGradient>
        <clipPath id="lido-round">
          <circle cx="280" cy="226" r="140" />
        </clipPath>
      </defs>
      <g className={s.steam}>
        <path d="M398 62q-16-18 0-34t0-34" />
        <path d="M398 62q18-20 4-38t8-36" />
      </g>
      <path d="M386 112V60h24v66Z" fill="#27405f" />
      <path d="M380 60h36v-9h-36Z" fill="#355375" />
      <path d="M60 372h440l34 68H26Z" fill="#132c4d" />
      <path d="M226 372h108l46 68H180Z" fill="url(#lido-spill)" />
      <circle cx="280" cy="226" r="156" fill="#1c3352" />
      <g clipPath="url(#lido-round)">
        <path d="M140 86h280v280H140Z" fill="#8a4b2c" />
        <path
          d="M175 80v290M210 80v290M350 80v290M385 80v290M245 80v40M280 80v40M315 80v40"
          stroke="#6b3620"
          strokeWidth="3"
        />
        <path d="M222 128q0-10 10-10h96q10 0 10 10v240H222Z" fill="#54291a" />
        <path d="M232 138q0-8 8-8h80q8 0 8 8v230h-96Z" fill="url(#lido-heat)" />
        <path d="M232 318h96v50h-96Z" fill="#a4481f" opacity=".55" />
        <g fill="#5a2413">
          <circle cx="262" cy="246" r="12" />
          <path d="M244 322q-2-58 18-58t18 58Z" />
          <circle cx="301" cy="256" r="11" />
          <path d="M285 322q0-50 16-50t18 50Z" />
        </g>
        <path d="M318 236v26" stroke="#54291a" strokeWidth="6" strokeLinecap="round" />
      </g>
      <circle cx="280" cy="226" r="148" fill="none" stroke="#34527a" strokeWidth="14" />
      <path
        d="M132 226a148 148 0 0 1 24-81M404 306a148 148 0 0 1-30 34"
        fill="none"
        stroke="#7da0c4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M150 340h52v34h-52ZM358 340h52v34h-52Z" fill="#27405f" />
      <path d="M448 372v-74M438 372h20" stroke="#34527a" strokeWidth="6" strokeLinecap="round" />
      <path d="M430 262h36l-5 38h-26Z" fill="#355375" />
      <path d="M428 304q20-14 40 0v44q-20 10-40 0Z" fill="#e6f3f6" />
      <path d="M428 322q20 8 40 0M428 334q20 8 40 0" stroke="#de2a26" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function Winter() {
  const [rounds, setRounds] = useState(2);
  const used = rounds * roundMinutes;
  return (
    <section id="winter" className={s.deck} data-deck data-winter="" aria-labelledby="winter-title">
      <div className={s.winterText}>
        <h2 id="winter-title">In winter the water is 5 and the sauna 85</h2>
        <p>
          From November to March we wheel a wooden barrel to the edge. Six people, one stove and a
          cold pool three steps away. {pounds(SAUNA_PRICE)} for {SESSION} minutes.
        </p>
      </div>
      <Barrel />
      <div className={s.rounds}>
        <fieldset className={s.pick}>
          <legend className={s.hidden}>How many rounds</legend>
          {[1, 2, 3].map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="rounds"
                checked={rounds === n}
                onChange={() => setRounds(n)}
              />
              <span>{["One round", "Two rounds", "Three rounds"][n - 1]}</span>
            </label>
          ))}
        </fieldset>
        <div className={s.minutes} aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <div key={n} data-off={n > rounds || undefined}>
              {ROUND.map((r) => (
                <i key={r.id} data-part={r.id} style={{ "--n": r.minutes } as CSSProperties}>
                  {n <= rounds && r.minutes}
                </i>
              ))}
            </div>
          ))}
          <span style={{ "--n": SESSION - 3 * roundMinutes } as CSSProperties} />
        </div>
        <ul className={s.key}>
          {ROUND.map((r) => (
            <li key={r.id} data-part={r.id}>
              {r.name}, {r.minutes} minutes
            </li>
          ))}
        </ul>
        <p aria-live="polite">
          {used} minutes of hot, cold and warm again. That leaves {SESSION - used} for socks and
          tea.
        </p>
      </div>
    </section>
  );
}
