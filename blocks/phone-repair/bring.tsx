"use client";

import { JOBS } from "./data";
import s from "./phone-repair.module.css";
import { useShop } from "./state";

const ALWAYS = [
  ["The phone", "Switched off if it got wet or the battery is swollen."],
  ["Its case", "We check that it still closes over the new part."],
  [
    "A backup",
    "Made at home, on your own wifi. Repairs rarely touch data, but rarely is not never.",
  ],
  ["Your passcode, in your head", "You type it yourself when we test the phone together."],
];

export function Bring() {
  const { part } = useShop();
  const list =
    part === "port"
      ? [...ALWAYS, ["Your cable and plug", "Sometimes the cable is the broken part."]]
      : ALWAYS;
  return (
    <section className={s.bring} aria-labelledby="bring-title">
      <h2 id="bring-title">Bring this</h2>
      <p>For your {JOBS[part].short}. Tick it off on the way out of the door.</p>
      <ul>
        {list.map(([thing, why]) => (
          <li key={thing}>
            <label>
              <input type="checkbox" />
              <span>
                <b>{thing}</b>
                {why}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
