"use client";

import { useState } from "react";
import s from "./repair-appliance.module.css";

const STEPS = [
  {
    title: "Unplug it and wait",
    text: "Water from a hot wash can scald. Give it an hour, or until the door glass feels cold.",
  },
  {
    title: "Open the flap, tray under",
    text: "Low on the right on most machines. A roasting tin fits, with a towel in front of it.",
  },
  {
    title: "Turn the cap slowly",
    text: "Anticlockwise, a quarter turn at a time. Close it again whenever the tray is full.",
  },
  {
    title: "Rinse, look, close",
    text: "Take out the coins and hair grips, rinse the filter, screw it back until it stops.",
  },
];

export function FilterSteps() {
  const [step, setStep] = useState(2);
  return (
    <section className={s.filter} id="filter" aria-labelledby="ra-filter">
      <svg
        className={s.filterArt}
        data-step={step + 1}
        viewBox="0 0 900 490"
        role="img"
        aria-label={`Drawing, step ${step + 1}: ${STEPS[step].title}`}
      >
        {/* The lower right corner of a washing machine */}
        <path d="M0 14H596a14 14 0 0 1 14 14V448H0" />
        <path d="M0 312A270 270 0 0 0 262 14M0 246A204 204 0 0 0 196 14" />
        <path d="M540 448v24h40v-24" />
        <path className={s.floor} d="M0 474H898" />
        {/* Hatch */}
        <rect className={s.hole} x="360" y="214" width="196" height="156" rx="8" />
        <circle className={s.floor} cx="458" cy="292" r="46" />
        <g className={s.cap}>
          <circle cx="458" cy="292" r="58" />
          <rect x="414" y="280" width="88" height="24" rx="12" />
        </g>
        <g className={s.flap}>
          <rect x="360" y="214" width="196" height="156" rx="8" />
          <path d="M434 238h48" />
        </g>
        <path className={s.water} d="M458 354V440" />
        {/* Tray */}
        <g className={s.tray}>
          <path d="M322 436H606l-20 38H342z" />
        </g>
        {/* The filter, lying in front */}
        <g className={s.found}>
          <rect x="636" y="394" width="24" height="80" rx="6" />
          <path d="M660 408h72a8 8 0 0 1 8 8v36a8 8 0 0 1-8 8h-72z" />
          <path d="M680 420v28M698 420v28M716 420v28" />
          <circle cx="784" cy="452" r="21" />
          <path d="M880 470h-52a6 6 0 0 1 0-13h46" />
        </g>
        {/* Plug, out of the wall */}
        <g className={s.plug}>
          <rect x="652" y="70" width="88" height="88" rx="8" />
          <path d="M696 88v18M676 126v12M716 126v12" />
          <path d="M610 300h30a24 24 0 0 0 24-24v-18" />
          <path d="M644 218h40v40h-40zM664 218v-18M652 218v-10M676 218v-10" />
        </g>
      </svg>
      <div className={s.filterText}>
        <h2 id="ra-filter">Clean the filter before you ring us</h2>
        <ol>
          {STEPS.map((x, i) => (
            <li key={x.title}>
              <button
                type="button"
                aria-current={i === step ? "step" : undefined}
                onClick={() => setStep(i)}
              >
                <span>{i + 1}</span>
                <b>{x.title}</b>
              </button>
              <p>{x.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
